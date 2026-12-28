import json
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
import build_site


class BuildSiteTest(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.site = Path(folder.name) / "site"
        build_site.build(self.site)

    def test_has_page_and_every_lesson(self) -> None:
        self.assertTrue((self.site / "index.html").is_file())
        self.assertTrue((self.site / "vendor" / "marked.esm.js").is_file())
        lessons = {file.name for file in (self.site / "lessons").iterdir()}
        self.assertEqual(lessons, {file.name for file in (HERE.parent / "教程").glob("*.md")})
        self.assertIn("00-课程路线.md", lessons)

    def test_tells_page_to_save_in_browser(self) -> None:
        answer = json.loads((self.site / "api" / "progress").read_text(encoding="utf-8"))
        self.assertEqual(answer, {"store": "browser"})

    def test_never_publishes_personal_progress(self) -> None:
        self.assertEqual([file.name for file in self.site.rglob("progress*.json")], [])

    def test_rebuild_drops_old_files(self) -> None:
        old = self.site / "lessons" / "旧课文.md"
        old.write_text("旧", encoding="utf-8")
        build_site.build(self.site)
        self.assertFalse(old.exists())


if __name__ == "__main__":
    unittest.main()
