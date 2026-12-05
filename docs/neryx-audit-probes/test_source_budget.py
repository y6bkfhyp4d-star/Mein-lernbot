import os
import subprocess
import tempfile
import unittest
from dataclasses import replace
from pathlib import Path

from source_budget import Entry, budget, partition_budget, snapshot, valid_path


def git(root, *args, data=None):
    e = dict(os.environ, GIT_AUTHOR_NAME="Fixture", GIT_AUTHOR_EMAIL="fixture@example.invalid",
             GIT_COMMITTER_NAME="Fixture", GIT_COMMITTER_EMAIL="fixture@example.invalid")
    return subprocess.run(["git", "-C", root, *args], input=data, capture_output=True,
                          env=e, check=True).stdout.decode().strip()


def row(i, size):
    return Entry(f"{i}.js", "A", None, f"{i:040x}", "100644", size)


class SourceBudgetTests(unittest.TestCase):
    def test_two_valid_parts_do_not_bypass_global_budget(self):
        rows = [row(i, 70_000) for i in range(1, 8)] + [row(8, 10_001)]
        parts = (rows[:4], rows[4:])
        self.assertTrue(all(budget(part)["budget_ok"] for part in parts))
        result = partition_budget(rows, parts)
        self.assertEqual((result["source_bytes"], result["reasons"]), (500_001, ["total-limit"]))
        self.assertFalse(result["budget_ok"])
        rows[-1] = replace(rows[-1], size=10_000)
        self.assertTrue(partition_budget(rows, (rows[:4], rows[4:]))["budget_ok"])

    def test_partition_must_keep_complete_metadata_for_each_path(self):
        rows = [row(1, 5), row(2, 5)]
        for label, parts in {
            "missing": (rows[:1],),
            "duplicate": (rows, rows[:1]),
            "foreign-path": (rows, [row(3, 5)]),
            "wrong-blob": ([replace(rows[0], blob=rows[1].blob), rows[1]],),
            "wrong-mode": ([replace(rows[0], mode="100755"), rows[1]],),
            "wrong-size": ([replace(rows[0], size=6), rows[1]],),
            "wrong-status": ([replace(rows[0], status="M"), rows[1]],),
        }.items():
            with self.subTest(label=label), self.assertRaises(ValueError):
                partition_budget(rows, parts)

    def test_per_file_and_path_caps_are_independent(self):
        self.assertEqual(budget([row(1, 70_001)])["reasons"], ["file-limit"])
        self.assertEqual(budget([row(i, 1) for i in range(1, 32)])["reasons"], ["path-limit"])

    def test_path_length_matches_scanner_utf16(self):
        for prefix in ("a" * 237, "🟦" * 118 + "a"):
            self.assertTrue(valid_path(prefix + ".js"))
            self.assertFalse(valid_path(prefix + "a.js"))
        for path in ("dir/../x.js", "dir//x.js", "dir\\x.js", "dir/\x1fx.js"):
            self.assertFalse(valid_path(path))

    def test_budget_is_not_a_coverage_or_success_verdict(self):
        self.assertTrue(budget([])["budget_ok"])
        self.assertEqual(budget([])["eligible"], 0)
        data = budget([replace(row(1, 25), path="fixture.JS")])
        self.assertTrue(data["budget_ok"])
        self.assertEqual(data["eligible"], 0)
        self.assertNotIn("complete", data)

    def test_git_pins_and_counts_full_blob_bytes_per_path(self):
        with tempfile.TemporaryDirectory() as root:
            git(root, "init", "-q", "--object-format=sha1")
            p = Path(root)
            (p / "removed.js").write_bytes(b"old")
            (p / "kept.py").write_bytes(b"v = 1\n")
            git(root, "add", ".")
            git(root, "commit", "-qm", "base")
            base = git(root, "rev-parse", "HEAD")
            (p / "removed.js").unlink()
            (p / "kept.py").write_bytes(b"v = 2\n")
            for name in ("a.js", "b.js", "readme.md"):
                (p / name).write_bytes(b"same\n")
            git(root, "add", "-A")
            tree = git(root, "write-tree")
            head = git(root, "commit-tree", tree, "-p", base, data=b"head\n")
            merge = git(root, "commit-tree", tree, "-p", base, "-p", head, data=b"merge\n")
            actual_tree, rows = snapshot(root, base, head, merge)
            self.assertEqual(actual_tree, tree)
            by_name = {r.path:r for r in rows}
            self.assertEqual(by_name["a.js"].blob, by_name["b.js"].blob)
            self.assertEqual(by_name["removed.js"].status, "D")
            self.assertEqual(by_name["removed.js"].previous_size, 3)
            self.assertIsNone(by_name["removed.js"].blob)
            self.assertNotEqual(by_name["kept.py"].previous_blob, by_name["kept.py"].blob)
            self.assertEqual(budget(rows)["source_bytes"], 16)
            self.assertEqual(budget(rows)["eligible"], 3)
            self.assertFalse(by_name["readme.md"].eligible)
            with self.assertRaisesRegex(ValueError, "merge identity"):
                snapshot(root, head, base, merge)
            with self.assertRaisesRegex(ValueError, "pinned object"):
                snapshot(root, tree, head, merge)


if __name__ == "__main__":
    unittest.main()
