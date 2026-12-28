"""学习网页的小服务器。只用 Python 标准库，只在这台电脑上能访问。"""

import json
import os
import sys
import threading
import time
import urllib.request
import webbrowser
from http import HTTPStatus
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

HERE = Path(__file__).resolve().parent
WEB_DIR = HERE / "web"
LESSONS_DIR = HERE.parent / "教程"
PROGRESS_FILE = HERE / "progress.json"

PORT = 8900  # 课程自己要用 8000、5173、10000，这里避开
APP_NAME = "quick-full-stack-learning"
MAX_BODY = 1_000_000

# 不用 mimetypes：Windows 注册表可能把 .js 改成 text/plain，浏览器就不肯运行
CONTENT_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8",
    ".md": "text/plain; charset=utf-8",
    ".svg": "image/svg+xml",
}


class ProgressStore:
    """学习进度，存在一个 JSON 文件里。"""

    def __init__(self, file: Path) -> None:
        self.file = file
        self.lock = threading.Lock()

    def load(self) -> dict:
        with self.lock:
            return self._read()

    def merge(self, patch: dict) -> dict:
        """只改 patch 里提到的条目，所以开着两个标签页也不会互相覆盖。值为 None 表示删掉。"""
        with self.lock:
            progress = self._read()
            for section in ("steps", "checks"):
                for key, value in patch.get(section, {}).items():
                    if value is None:
                        progress[section].pop(key, None)
                    else:
                        progress[section][key] = value
            if "last" in patch:
                progress["last"] = patch["last"]
            self._write(progress)
            return progress

    def _read(self) -> dict:
        empty = {"steps": {}, "checks": {}, "last": None}
        try:
            saved = json.loads(self.file.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return empty
        except ValueError:
            saved = None
        if not is_valid_patch(saved):
            backup = self.file.with_name(f"progress.broken-{time.time_ns()}.json")
            self.file.rename(backup)
            print(f"进度文件损坏，已改名保留：{backup.name}。进度从头开始记。")
            return empty
        return empty | saved

    def _write(self, progress: dict) -> None:
        # 先写临时文件再替换：中途断电也不会留下半个文件
        temporary = self.file.with_suffix(".tmp")
        temporary.write_text(json.dumps(progress, ensure_ascii=False, indent=1), encoding="utf-8")
        os.replace(temporary, self.file)


def is_valid_patch(patch: object) -> bool:
    if not isinstance(patch, dict) or not patch.keys() <= {"steps", "checks", "last"}:
        return False
    for section in ("steps", "checks"):
        entries = patch.get(section, {})
        if not isinstance(entries, dict):
            return False
        if not all(value is None or isinstance(value, str) for value in entries.values()):
            return False
    last = patch.get("last")
    return last is None or isinstance(last, dict)


def find_file(url_path: str) -> Path | None:
    """把网址变成文件。只认 web/ 里的文件和 教程/ 里的 .md，别的一律当作不存在。"""
    path = unquote(url_path)
    if "\\" in path or ":" in path or "\0" in path:
        return None
    if path.startswith("/lessons/"):
        folder, name, allowed = LESSONS_DIR, path.removeprefix("/lessons/"), {".md"}
        if "/" in name:  # 课文都在同一层。//主机/x.md 在 Windows 上是网络路径，查一下就会去连那台主机
            return None
    else:
        folder, name, allowed = WEB_DIR, path.lstrip("/") or "index.html", CONTENT_TYPES.keys()
    file = (folder / name).resolve()
    if file.is_relative_to(folder) and file.suffix in allowed and file.is_file():
        return file
    return None


class Handler(BaseHTTPRequestHandler):
    store: ProgressStore

    def do_GET(self) -> None:
        if not self.is_local():
            return self.send_text(HTTPStatus.FORBIDDEN)
        path = urlsplit(self.path).path
        if path == "/api/ping":
            return self.send_json({"app": APP_NAME})
        if path == "/api/progress":
            return self.send_json(self.store.load())
        file = find_file(path)
        if file is None:
            return self.send_text(HTTPStatus.NOT_FOUND)
        self.send_body(HTTPStatus.OK, CONTENT_TYPES[file.suffix], file.read_bytes())

    def do_POST(self) -> None:
        try:
            length = int(self.headers.get("Content-Length") or 0)
        except ValueError:
            length = -1
        if length < 0:  # 负数会让 read 一直等下去
            self.close_connection = True
            return self.send_text(HTTPStatus.BAD_REQUEST)
        if length > MAX_BODY:
            self.close_connection = True
            return self.send_text(HTTPStatus.REQUEST_ENTITY_TOO_LARGE)
        body = self.rfile.read(length)
        if not self.is_local():
            return self.send_text(HTTPStatus.FORBIDDEN)
        if urlsplit(self.path).path != "/api/progress":
            return self.send_text(HTTPStatus.NOT_FOUND)
        if self.headers.get_content_type() != "application/json":
            return self.send_text(HTTPStatus.UNSUPPORTED_MEDIA_TYPE)
        try:
            patch = json.loads(body)
        except ValueError:
            patch = None
        if not is_valid_patch(patch):
            return self.send_text(HTTPStatus.BAD_REQUEST)
        self.send_json(self.store.merge(patch))

    def is_local(self) -> bool:
        """只接受从学习网页自己发来的请求，挡住别的网站。"""
        port = self.server.server_address[1]
        hosts = {f"127.0.0.1:{port}", f"localhost:{port}"}
        origin = self.headers.get("Origin")
        return self.headers.get("Host") in hosts and (origin is None or origin.removeprefix("http://") in hosts)

    def send_json(self, data: dict) -> None:
        self.send_body(HTTPStatus.OK, "application/json", json.dumps(data, ensure_ascii=False).encode())

    def send_text(self, status: HTTPStatus) -> None:
        self.send_body(status, "text/plain; charset=utf-8", status.phrase.encode())

    def send_body(self, status: HTTPStatus, content_type: str, body: bytes) -> None:
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")  # 改了课文，刷新就能看到
        self.end_headers()
        self.wfile.write(body)

    def log_message(self, *args: object) -> None:
        pass


class Server(ThreadingHTTPServer):
    daemon_threads = True
    # Windows 上设成 True 会让两个程序同时占住一个端口
    allow_reuse_address = os.name != "nt"


def create_server(port: int, progress_file: Path) -> Server:
    handler = type("ProgressHandler", (Handler,), {"store": ProgressStore(progress_file)})
    return Server(("127.0.0.1", port), handler)


def is_already_running(port: int) -> bool:
    try:
        with urllib.request.urlopen(f"http://127.0.0.1:{port}/api/ping", timeout=2) as response:
            return json.load(response).get("app") == APP_NAME
    except (OSError, ValueError, AttributeError):
        return False


def main() -> int:
    url = f"http://127.0.0.1:{PORT}/"
    try:
        server = create_server(PORT, PROGRESS_FILE)
    except OSError:
        if is_already_running(PORT):
            print("学习网页已经开着，直接打开。")
            webbrowser.open(url)
            return 0
        print(f"打不开：{PORT} 端口被别的程序占用了。关掉那个程序，再双击一次。")
        return 1
    print(f"学习网页：{url}")
    print("学习时不要关这个窗口。学完了，按 Ctrl + C 或者直接关掉它。")
    webbrowser.open(url)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("已停止。进度已经保存。")
    finally:
        server.server_close()
    return 0


if __name__ == "__main__":
    sys.exit(main())
