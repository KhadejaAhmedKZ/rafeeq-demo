"""
Rafeeq caregiver Q&A - local HTTP server for the Expo app.

Runs the same pipeline as qa.py (emergency check, treatment check, retrieval, Gemini, safety layer)
and returns the result as JSON. Uses only the Python standard library on top of what qa.py needs.

Start it from the knowledge_base folder:
    py server.py              # listens on port 8000 on every network interface
    py server.py --port 8010  # another port

The app calls:
    POST /ask      {"question": "...", "caregiver_id": "...", "child_id": "..."}
    GET  /health   -> {"ok": true, "chunks": <number of chunks in the vector store>}

Response of /ask:
    {"status": "answered" | "forwarded" | "emergency",
     "answer": "text with [1][2] citations (disclaimer removed)",
     "disclaimer": "...",
     "sources": [{"n": 1, "title": "...", "org": "...", "url": "..."}],
     "language": "en" | "ar", "reason": "..."}

Your phone and this computer must be on the same Wi-Fi. The first time, Windows may ask whether to
allow Python through the firewall: allow it on private networks.
"""
import argparse
import json
import re
import socket
import sys
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

import rag_common as rc
import qa

if sys.platform == "win32":
    sys.stdout.reconfigure(encoding="utf-8")

COLLECTION = rc.get_collection()       # load the vector store once, not on every question
LOCK = threading.Lock()                # qa.ask writes log files; answer one question at a time
MAX_QUESTION_CHARS = 1000

SOURCE_LINE = re.compile(r"^(?:\[(\d+)\]\s*)?(.*?)(?:\.\s+(https?://\S+))?\s*$")
SOURCE_ID = re.compile(r"^[A-Z]{2,6}-\d{3}\s+-\s+")


def parse_source(line, i):
    """'[1] YE-003 - Seizure triggers - Young Epilepsy. https://...' -> {n, title, org, url}"""
    m = SOURCE_LINE.match(line.strip())
    n, label, url = (m.group(1), m.group(2), m.group(3)) if m else (None, line, None)
    had_id = bool(SOURCE_ID.match(label.strip()))
    label = SOURCE_ID.sub("", label).strip()          # drop the internal id, e.g. "YE-003 - "
    parts = [p.strip() for p in label.split(" - ") if p.strip()]
    if len(parts) < 2:
        title, org = label, ""
    elif had_id:                                      # "[1] YE-003 - Seizure triggers - Young Epilepsy"
        title, org = " - ".join(parts[:-1]), parts[-1]
    else:                                             # fixed emergency sources: "CDC - First Aid for Seizures"
        org, title = parts[0], " - ".join(parts[1:])
    return {"n": int(n) if n else i + 1, "title": title, "org": org, "url": url}


def answer(question, caregiver_id=None, child_id=None):
    with LOCK:
        r = qa.ask(question, caregiver_id=caregiver_id, child_id=child_id, collection=COLLECTION)
    lang = r.get("language", "en")
    disclaimer = qa.TEXT[lang]["disclaimer"]
    text = r.get("answer", "").replace(disclaimer, "").strip()
    return {
        "status": r.get("status"),
        "answer": text,
        "disclaimer": disclaimer,
        "sources": [parse_source(s, i) for i, s in enumerate(r.get("sources", []))],
        "language": lang,
        "reason": r.get("reason", ""),
    }


class Handler(BaseHTTPRequestHandler):
    def _send(self, code, payload):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")          # the web preview runs on another port
        self.send_header("Access-Control-Allow-Headers", "Content-Type")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self):
        self._send(204, {})

    def do_GET(self):
        if self.path.rstrip("/") == "/health":
            self._send(200, {"ok": True, "chunks": COLLECTION.count()})
        else:
            self._send(404, {"error": "not found"})

    def do_POST(self):
        if self.path.rstrip("/") != "/ask":
            self._send(404, {"error": "not found"})
            return
        try:
            length = int(self.headers.get("Content-Length", 0))
            data = json.loads(self.rfile.read(length) or b"{}")
        except (ValueError, json.JSONDecodeError):
            self._send(400, {"error": "send JSON like {\"question\": \"...\"}"})
            return
        question = str(data.get("question", "")).strip()[:MAX_QUESTION_CHARS]
        if not question:
            self._send(400, {"error": "question is empty"})
            return
        try:
            self._send(200, answer(question, data.get("caregiver_id"), data.get("child_id")))
        except Exception as e:                       # quota, network, ... -> the app shows a friendly message
            msg = str(e)
            print(f"  ! error: {msg[:200]}")
            self._send(503, {"error": "daily_limit" if rc.is_daily_limit(msg) else "unavailable", "detail": msg[:300]})

    def log_message(self, fmt, *args):
        print(f"  {self.address_string()} {fmt % args}")


def lan_ip():
    s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
    try:
        s.connect(("10.255.255.255", 1))
        return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"
    finally:
        s.close()


if __name__ == "__main__":
    ap = argparse.ArgumentParser(description="Rafeeq caregiver Q&A server for the app.")
    ap.add_argument("--port", type=int, default=8000)
    args = ap.parse_args()
    if COLLECTION.count() == 0:
        sys.exit("The vector database is empty - run  py ingest.py  first.")
    print(f"Rafeeq Q&A server ready: {COLLECTION.count()} chunks loaded.")
    print(f"  On this computer:      http://localhost:{args.port}/health")
    print(f"  From your phone:       http://{lan_ip()}:{args.port}/health")
    print("  Press Ctrl+C to stop.\n")
    ThreadingHTTPServer(("0.0.0.0", args.port), Handler).serve_forever()
