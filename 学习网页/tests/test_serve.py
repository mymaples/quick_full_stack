import http.client
import json
import sys
import tempfile
import threading
import unittest
from pathlib import Path
from unittest import mock
from urllib.parse import quote

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import serve


class ServerTest(unittest.TestCase):
    def setUp(self) -> None:
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.progress_file = Path(folder.name) / "progress.json"
        self.start()

    def start(self) -> None:
        self.server = serve.create_server(0, self.progress_file)
        self.port = self.server.server_address[1]
        threading.Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.stop, self.server)

    @staticmethod
    def stop(server) -> None:
        server.shutdown()
        server.server_close()

    def request(self, method: str, path: str, body: object = None, **headers: str):
        connection = http.client.HTTPConnection("127.0.0.1", self.port, timeout=5)
        self.addCleanup(connection.close)
        data = None if body is None else json.dumps(body).encode()
        headers = {name.replace("_", "-"): value for name, value in headers.items()}
        if data is not None:
            headers.setdefault("Content-Type", "application/json")
        connection.request(method, path, data, headers)
        response = connection.getresponse()
        return response, response.read()

    def save(self, patch: dict, **headers: str):
        return self.request("POST", "/api/progress", patch, **headers)

    def load(self) -> dict:
        return json.loads(self.request("GET", "/api/progress")[1])

    def test_serves_page_and_scripts(self) -> None:
        response, body = self.request("GET", "/")
        self.assertEqual(response.status, 200)
        self.assertIn(b"<!doctype html>", body.lower())
        response, _ = self.request("GET", "/parse.js")
        self.assertEqual(response.status, 200)
        self.assertIn("text/javascript", response.getheader("Content-Type"))

    def test_serves_lesson(self) -> None:
        response, body = self.request("GET", "/lessons/" + quote("00-课程路线.md"))
        self.assertEqual(response.status, 200)
        self.assertIn("课程路线", body.decode())

    def test_files_outside_the_two_folders_are_not_served(self) -> None:
        for path in (
            "/../serve.py",
            "/%2e%2e/serve.py",
            "/..%5cserve.py",
            "/lessons/../README.md",
            "/lessons/%2e%2e%2fREADME.md",
            "/lessons/..%5cREADME.md",
            "/D:/Claude/quick_full_stack/README.md",
            "/lessons/D:%5cClaude%5cquick_full_stack%5cREADME.md",
            "/progress.json",
            "/nothing%00.js",
        ):
            with self.subTest(path):
                self.assertEqual(self.request("GET", path)[0].status, 404)

    def test_network_paths_never_reach_the_file_system(self) -> None:
        # Windows 上 //主机/共享/x.md 是网络路径，光是查一下文件在不在，就会带着登录凭据去连那台主机
        for path in ("/lessons///host/share/x.md", "/lessons/%2f%2fhost/share/x.md", "/lessons//x.md", "///host/share/x.js"):
            with self.subTest(path), mock.patch.object(Path, "resolve", autospec=True, side_effect=lambda file: file) as resolve:
                serve.find_file(path)
                touched = [str(call.args[0]) for call in resolve.call_args_list]
                self.assertEqual([file for file in touched if not file.startswith(str(serve.HERE.parent))], [])

    def test_bad_content_length_is_rejected(self) -> None:
        for length in ("-1", "abc"):
            with self.subTest(length):
                response, _ = self.request("POST", "/api/progress", Content_Length=length, Content_Type="application/json")
                self.assertEqual(response.status, 400)

    def test_progress_starts_empty(self) -> None:
        self.assertEqual(self.load(), {"steps": {}, "checks": {}, "last": None})

    def test_saved_progress_survives_restart(self) -> None:
        self.save({"steps": {"第01课.md/1.1": "2026-12-23T10:00:00Z"}, "last": {"file": "第01课.md", "screen": "1.2"}})
        self.start()
        self.assertEqual(self.load()["steps"], {"第01课.md/1.1": "2026-12-23T10:00:00Z"})
        self.assertEqual(self.load()["last"], {"file": "第01课.md", "screen": "1.2"})

    def test_two_tabs_do_not_overwrite_each_other(self) -> None:
        self.save({"steps": {"a": "t1"}})
        self.save({"steps": {"b": "t2"}, "checks": {"c": "t3"}})
        self.assertEqual(self.load()["steps"], {"a": "t1", "b": "t2"})

    def test_null_removes_an_entry(self) -> None:
        self.save({"steps": {"a": "t1", "b": "t2"}})
        self.save({"steps": {"a": None}})
        self.assertEqual(self.load()["steps"], {"b": "t2"})

    def test_broken_file_is_kept_as_backup(self) -> None:
        for content in ("{ 写到一半", "[]", '{"steps": 3}'):
            with self.subTest(content):
                self.progress_file.write_text(content, encoding="utf-8")
                self.assertEqual(self.load()["steps"], {})
                self.assertFalse(self.progress_file.exists())
                backups = [f.read_text(encoding="utf-8") for f in self.progress_file.parent.glob("progress.broken-*.json")]
                self.assertIn(content, backups)

    def test_other_sites_cannot_write(self) -> None:
        patch = {"steps": {"a": "t"}}
        self.assertEqual(self.save(patch, Origin="http://evil.example")[0].status, 403)
        self.assertEqual(self.save(patch, Host="evil.example")[0].status, 403)
        self.assertEqual(self.save(patch, Content_Type="text/plain")[0].status, 415)
        self.assertEqual(self.load()["steps"], {})

    def test_own_page_can_write(self) -> None:
        response, _ = self.save({"steps": {"a": "t"}}, Origin=f"http://127.0.0.1:{self.port}")
        self.assertEqual(response.status, 200)

    def test_malformed_patch_is_rejected(self) -> None:
        for patch in ([], {"steps": []}, {"steps": {"a": 1}}, {"other": {}}, {"last": "x"}):
            with self.subTest(patch):
                self.assertEqual(self.save(patch)[0].status, 400)
        self.assertEqual(self.load()["steps"], {})

    def test_second_copy_cannot_take_the_port_and_recognises_the_first(self) -> None:
        with self.assertRaises(OSError):
            serve.create_server(self.port, self.progress_file)
        self.assertTrue(serve.is_already_running(self.port))

    def test_free_port_is_not_reported_as_running(self) -> None:
        server = serve.create_server(0, self.progress_file)
        port = server.server_address[1]
        server.server_close()
        self.assertFalse(serve.is_already_running(port))


if __name__ == "__main__":
    unittest.main()
