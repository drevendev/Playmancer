import copy
import importlib.util
import json
from pathlib import Path
import tempfile
import unittest

SPEC = importlib.util.spec_from_file_location('shards', Path(__file__).resolve().parents[1] / 'scripts/historical_browser_shards.py')
shards = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(shards)


class HistoricalShardTests(unittest.TestCase):
    def setUp(self):
        self.cases = [{'name': f'case {i}', 'run': 'true', 'env': {}} for i in range(9)]
        self.receipts = [shards.expected_receipt(self.cases, 'digest', 'sha', 'run', i) for i in range(4)]

    def verify(self, receipts, core='success', matrix='success'):
        shards.verify_receipts(self.cases, 'digest', 'sha', 'run', receipts, core, matrix)

    def test_partition_covers_every_case_once(self):
        indexes = [i for shard in range(4) for i, _ in shards.partition(self.cases, shard)]
        self.assertEqual(sorted(indexes), list(range(9)))
        self.assertEqual([len(shards.partition(self.cases, s)) for s in range(4)], [3, 2, 2, 2])
        self.verify(self.receipts)

    def test_rejects_missing_duplicate_unexpected_or_wrong_revision(self):
        self.assertRaises(ValueError, self.verify, self.receipts[:-1])
        self.assertRaises(ValueError, self.verify, self.receipts + [self.receipts[0]])
        for key, value in [('sha', 'old'), ('run_id', 'old'), ('manifest_sha256', 'old'), ('shard', 4)]:
            bad = copy.deepcopy(self.receipts)
            bad[0][key] = value
            self.assertRaises(ValueError, self.verify, bad)

    def test_rejects_missing_duplicate_unexpected_or_failed_cases(self):
        for modify in [lambda c: c.pop(), lambda c: c.append(c[0]),
                       lambda c: c[0].update(index=999), lambda c: c[0].update(returncode=1)]:
            bad = copy.deepcopy(self.receipts)
            modify(bad[0]['cases'])
            self.assertRaises(ValueError, self.verify, bad)
        for outcome in ['failure', 'cancelled', 'skipped']:
            self.assertRaises(ValueError, self.verify, self.receipts, matrix=outcome)
            self.assertRaises(ValueError, self.verify, self.receipts, core=outcome)

    def test_runner_preserves_environment_and_failure_evidence(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            self.cases[0]['env'] = {'EXPECTED': 'ok'}
            self.cases[0]['run'] = 'test "$EXPECTED" = ok\nmkdir .test-artifacts\nprintf yes > .test-artifacts/witness'
            self.cases[4]['run'] = 'mkdir .test-artifacts\nprintf failure > .test-artifacts/witness\nfalse\nexit 0'
            with self.assertRaises(RuntimeError):
                shards.run_shard(self.cases, 'digest', 'sha', 'run', 0, root, root / 'out')
            receipt = json.loads((root / 'out/receipt.json').read_text())
            self.assertEqual([c['returncode'] for c in receipt['cases']], [0, 1])
            self.assertEqual((root / 'out/evidence/case-000/witness').read_text(), 'yes')
            self.assertEqual((root / 'out/evidence/case-004/witness').read_text(), 'failure')
            self.assertFalse((root / 'out/evidence/case-008').exists())
            self.assertRaises(ValueError, self.verify, [receipt] + self.receipts[1:])

    def test_manifest_rejects_duplicate_names(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / 'cases.json'
            path.write_text(json.dumps(self.cases))
            self.assertEqual(shards.load_manifest(path)[0], self.cases)
            path.write_text(json.dumps(self.cases + [self.cases[0]]))
            self.assertRaises(ValueError, shards.load_manifest, path)


if __name__ == '__main__':
    unittest.main()
