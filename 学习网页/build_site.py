"""把学习网页打包成纯静态文件，放到 _site/，给 GitHub Pages 用。只用 Python 标准库。"""

import json
import shutil
from pathlib import Path

HERE = Path(__file__).resolve().parent
SITE_DIR = HERE / "_site"


def build(site: Path) -> None:
    if site.exists():
        shutil.rmtree(site)
    shutil.copytree(HERE / "web", site)
    lessons = site / "lessons"
    lessons.mkdir()
    for file in (HERE.parent / "教程").glob("*.md"):
        shutil.copy(file, lessons)
    # 线上没有 serve.py。网页读到这句话，就把进度存在浏览器里（见 web/store.js）
    (site / "api").mkdir()
    (site / "api" / "progress").write_text(json.dumps({"store": "browser"}), encoding="utf-8")


if __name__ == "__main__":
    build(SITE_DIR)
    print(f"打包好了：{SITE_DIR}")
