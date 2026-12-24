"""Run and attest deterministic shards of the historical Chromium inventory."""
import argparse
import hashlib
import json
import os
from pathlib import Path
import shutil
import subprocess

SHARDS = 4
ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / 'scripts/historical-browser-cases.json'


def load_manifest(path):
    raw = path.read_bytes()
    cases = json.loads(raw)
    if not isinstance(cases, list) or len(cases) < SHARDS:
        raise ValueError('historical inventory is empty or undersized')
    names = set()
    for case in cases:
        if (not isinstance(case, dict) or set(case) != {'name', 'run', 'env'}
                or not isinstance(case['name'], str) or not case['name'].strip()
                or not isinstance(case['run'], str) or not case['run'].strip()
                or not isinstance(case['env'], dict)
                or any(not isinstance(v, str) or not k or '=' in k or '\0' in k + v
                       for k, v in case['env'].items())
                or case['name'] in names):
            raise ValueError('invalid or duplicate historical case')
        names.add(case['name'])
    return cases, hashlib.sha256(raw).hexdigest()


def partition(cases, shard):
    if type(shard) is not int or not 0 <= shard < SHARDS:
        raise ValueError('invalid shard')
    return [(i, case) for i, case in enumerate(cases) if i % SHARDS == shard]


def expected_receipt(cases, digest, sha, run_id, shard):
    return {'sha': sha, 'run_id': run_id, 'manifest_sha256': digest, 'shard': shard,
            'cases': [{'index': i, 'name': case['name'], 'returncode': 0}
                      for i, case in partition(cases, shard)]}


def verify_receipts(cases, digest, sha, run_id, receipts, core_result, matrix_result):
    if core_result != 'success' or matrix_result != 'success':
        raise ValueError('core or matrix job did not succeed')
    seen = set()
    for receipt in receipts:
        if not isinstance(receipt, dict):
            raise ValueError('invalid receipt')
        shard = receipt.get('shard')
        if type(shard) is not int or shard not in range(SHARDS) or shard in seen:
            raise ValueError('missing, duplicate or unexpected shard')
        if receipt != expected_receipt(cases, digest, sha, run_id, shard):
            raise ValueError(f'shard {shard} receipt mismatch')
        seen.add(shard)
    if seen != set(range(SHARDS)):
        raise ValueError('missing shard receipt')


def run_shard(cases, digest, sha, run_id, shard, root, output):
    output.mkdir(parents=True, exist_ok=False)
    artifacts = root / '.test-artifacts'
    if artifacts.exists():
        raise ValueError('historical shard must start with a clean artifact directory')
    receipt = expected_receipt(cases, digest, sha, run_id, shard)
    receipt['cases'] = []
    try:
        for i, case in partition(cases, shard):
            print(f"::group::{case['name']}", flush=True)
            try:
                # GitHub's default shell inside a job container is sh -e.
                result = subprocess.run(['sh', '-e', '-c', case['run']], cwd=root,
                                        env={**os.environ, **case['env']}, check=False)
                receipt['cases'].append({'index': i, 'name': case['name'],
                                         'returncode': result.returncode})
            finally:
                if artifacts.exists():
                    destination = output / 'evidence' / f'case-{i:03d}'
                    destination.parent.mkdir(exist_ok=True)
                    shutil.move(str(artifacts), destination)
                print('::endgroup::', flush=True)
            if result.returncode:
                raise RuntimeError(f"historical case {i} failed: {result.returncode}")
    finally:
        (output / 'receipt.json').write_text(json.dumps(receipt, indent=2) + '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--manifest', type=Path, default=MANIFEST)
    sub = parser.add_subparsers(dest='command', required=True)
    runner = sub.add_parser('run')
    runner.add_argument('shard', type=int)
    runner.add_argument('output', type=Path)
    gate = sub.add_parser('gate')
    gate.add_argument('receipts', type=Path)
    gate.add_argument('core_result')
    gate.add_argument('matrix_result')
    args = parser.parse_args()
    cases, digest = load_manifest(args.manifest)
    sha, run_id = os.environ['GITHUB_SHA'], os.environ['GITHUB_RUN_ID']
    if args.command == 'run':
        run_shard(cases, digest, sha, run_id, args.shard, ROOT, args.output)
    else:
        receipts = [json.loads(p.read_bytes()) for p in sorted(args.receipts.rglob('receipt.json'))]
        verify_receipts(cases, digest, sha, run_id, receipts, args.core_result, args.matrix_result)
        print(f'Historical Chromium acceptance: {len(cases)} cases, {SHARDS} shards, {sha}')


if __name__ == '__main__':
    main()
