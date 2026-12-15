"""Offline discovery ingestion must fail closed on non-regular or invalid inputs."""
import hashlib
import importlib.util
import json
import os
import sqlite3
import subprocess
import sys
import tempfile
import unittest
from contextlib import closing
from pathlib import Path
from unittest.mock import patch

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "scripts/catalog-discovery-index.py"
SPEC = importlib.util.spec_from_file_location("index_input", SCRIPT)
INDEX = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(INDEX)

FIXTURE = {"kind": "real", "schemaVersion": 1, "snapshotId": "test-fixture",
           "games": [{"kind": "game", "id": "fixture:1", "name": "Тестовая игра",
                      "aliases": ["Test game"], "storeLinks": []}]}
RAW = json.dumps(FIXTURE, ensure_ascii=False).encode("utf-8")


class DiscoveryInputTests(unittest.TestCase):
    @unittest.skipUnless(hasattr(os, "mkfifo") and hasattr(os, "O_NONBLOCK"),
                         "requires POSIX FIFO and non-blocking open")
    def test_fifo_without_writer_fails_promptly(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"pipe", Path(tmp)/"index.sqlite"
            os.mkfifo(source)
            result = subprocess.run([sys.executable, str(SCRIPT), "build", str(source), str(dest)],
                                    capture_output=True, text=True, timeout=3)
            self.assertNotEqual(result.returncode, 0)
            self.assertIn("regular file", result.stderr)
            self.assertFalse(dest.exists())

    def test_rejects_non_utf8_and_bom_without_output(self):
        for raw in (RAW.decode("utf-8").encode("utf-16"), RAW.decode("utf-8").encode("utf-32"),
                    b"\xef\xbb\xbf" + RAW, b"\xff" + RAW,
                    RAW.replace(b"Test game", b"Test\xffgame", 1)):
            with self.subTest(prefix=raw[:4]), tempfile.TemporaryDirectory() as tmp:
                source, dest = Path(tmp)/"catalog.json", Path(tmp)/"index.sqlite"
                source.write_bytes(raw)
                with self.assertRaises((UnicodeError, ValueError)):
                    INDEX.build(source, dest)
                self.assertFalse(dest.exists())

    def test_exact_limit_preserves_raw_digest_and_search(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"catalog.json", Path(tmp)/"index.sqlite"
            source.write_bytes(RAW)
            with patch.object(INDEX, "MAX_SOURCE_BYTES", len(RAW)):
                INDEX.build(source, dest)
                with closing(sqlite3.connect(dest)) as db:
                    page = INDEX.search(db, "ТЕСТОВАЯ")
                    self.assertEqual([x["id"] for x in page["items"]], ["fixture:1"])
                    self.assertEqual(page["sourceSha256"], hashlib.sha256(RAW).hexdigest())
                    self.assertEqual(page["snapshotId"], FIXTURE["snapshotId"])
                source.write_bytes(RAW + b" ")
                dest.unlink()
                with self.assertRaisesRegex(ValueError, "input budget"):
                    INDEX.build(source, dest)
                self.assertFalse(dest.exists())

    def test_growth_after_fstat_remains_bounded(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"catalog.json", Path(tmp)/"index.sqlite"
            source.write_bytes(RAW)
            real_fstat = os.fstat
            def grow_after_stat(fd):
                info = real_fstat(fd)
                with source.open("ab") as stream:
                    stream.write(b"  ")
                return info
            with patch.object(INDEX, "MAX_SOURCE_BYTES", len(RAW)), patch.object(INDEX.os, "fstat", side_effect=grow_after_stat):
                with self.assertRaisesRegex(ValueError, "input budget"):
                    INDEX.build(source, dest)
            self.assertFalse(dest.exists())

    def test_existing_destination_untouched_on_invalid_source(self):
        with tempfile.TemporaryDirectory() as tmp:
            source, dest = Path(tmp)/"catalog.json", Path(tmp)/"index.sqlite"
            source.write_bytes(b"not json")
            dest.write_bytes(b"last good")
            with self.assertRaises(ValueError):
                INDEX.build(source, dest)
            self.assertEqual(dest.read_bytes(), b"last good")


if __name__ == "__main__":
    unittest.main()
