"""
Rafeeq RAG - shared settings and helpers (imported by every other script).

Holds the settings that must be the same everywhere (embedding model, chunk size, thresholds) and
the functions that talk to Gemini and to the vector store.

API key: put it in a .env file next to these scripts (never commit or share this file):
    GEMINI_API_KEY=your-key-here
"""

import hashlib
import json
import logging
import os
import re
import sqlite3
import time
from pathlib import Path

logging.getLogger("google_genai").setLevel(logging.ERROR)    # hide the library's info messages

BASE = Path(__file__).resolve().parent
XLSX = BASE / "Rafeeq_Sources.xlsx"
DB_DIR = BASE / "vector_store"         # the app's vector store (plain files)
COLLECTION = "rafeeq_kb"
EMBED_CACHE = BASE / "embed_cache.sqlite"   # every vector ever computed, so nothing is embedded twice

# ---- embeddings
EMBED_MODEL = "gemini-embedding-001"   # multilingual (Arabic + English)
EMBED_DIM = 768
EMBED_BATCH = 20                       # texts per API call
BATCH_PAUSE = 15                       # seconds between calls (free-tier per-minute limit)

# ---- chunking, measured in TOKENS (set by: py chunk_sweep.py report --apply)
TOKENIZER = "cl100k_base"              # standard tokenizer used to count tokens
CHUNK_SIZE = 1024                       # tokens per chunk
CHUNK_OVERLAP = 205                     # tokens shared by neighbouring chunks
MIN_CHUNK_CHARS = 80                   # shorter pieces (stray headings) are dropped

# ---- answering (qa.py)
GEN_MODELS = [                         # tried in order; the first one that works is kept
    "gemini-3.5-flash-lite",
    "gemini-3.1-flash-lite",
    "gemini-3.6-flash",
    "gemini-3.8-flash",
    "gemini-2.5-flash",
]
TOP_K = 12                             # chunks retrieved before filtering
MAX_CONTEXT = 6                        # chunks given to the LLM
MAX_PER_SOURCE = 2                     # so answers draw on several organisations
MIN_CHUNK_SCORE = 0.69                 # chunks below this are dropped   (set by: py calibrate.py --apply)
ANSWER_THRESHOLD = 0.69                # best chunk below this -> doctor (set by: py calibrate.py --apply)


# ================================================================== API key and client
def load_api_key():
    """Read GEMINI_API_KEY from .env or the environment."""
    try:
        from dotenv import load_dotenv
        load_dotenv(BASE / ".env")
    except ImportError:
        pass
    key = os.environ.get("GEMINI_API_KEY") or os.environ.get("GOOGLE_API_KEY")
    if not key:
        raise SystemExit("No API key found. Put GEMINI_API_KEY=... in a .env file next to the scripts.")
    return key


_client = None


def get_client():
    """One shared Gemini client; every request times out after 60 s so nothing hangs forever."""
    global _client
    if _client is None:
        from google import genai
        from google.genai import types
        _client = genai.Client(api_key=load_api_key(), http_options=types.HttpOptions(timeout=60_000))
    return _client


def is_retryable(msg):
    """True for temporary problems (rate limit, busy server, network drop) worth retrying."""
    return any(c in msg.lower() for c in ("429", "resource_exhausted", "500", "503", "unavailable",
                                          "deadline", "timed out", "timeout", "getaddrinfo",
                                          "connection", "network", "temporarily"))


def is_daily_limit(msg):
    return "perday" in msg.lower().replace(" ", "") or "per day" in msg.lower()


# ================================================================== tokens and chunking
def count_tokens(text):
    import tiktoken
    return len(tiktoken.get_encoding(TOKENIZER).encode(text))


def token_splitter(size=None, overlap=None):
    """Splitter that cuts text into pieces of at most `size` tokens, preferring paragraph, line and
    sentence boundaries, with `overlap` tokens repeated between neighbouring pieces."""
    from langchain_text_splitters import RecursiveCharacterTextSplitter
    return RecursiveCharacterTextSplitter.from_tiktoken_encoder(
        encoding_name=TOKENIZER,
        chunk_size=size or CHUNK_SIZE,
        chunk_overlap=CHUNK_OVERLAP if overlap is None else overlap,
        separators=["\n\n", "\n", ". ", "۔ ", "، ", "; ", ", ", " ", ""])


# ================================================================== embeddings (with cache)
def _normalise(vec):
    norm = sum(v * v for v in vec) ** 0.5 or 1.0
    return [v / norm for v in vec]


def _cache():
    con = sqlite3.connect(EMBED_CACHE)
    con.execute("CREATE TABLE IF NOT EXISTS emb (k TEXT PRIMARY KEY, v TEXT)")
    return con


def _key(text, task):
    return hashlib.sha1(f"{EMBED_MODEL}|{EMBED_DIM}|{task}|{text}".encode("utf-8")).hexdigest()


def embed_texts(texts, task="RETRIEVAL_DOCUMENT"):
    """Turn texts into vectors with Gemini. task = RETRIEVAL_DOCUMENT (chunks) or RETRIEVAL_QUERY (questions).
    Vectors are saved in embed_cache.sqlite after every batch: a stopped run continues where it
    stopped, and text that was embedded before is never sent again."""
    from google.genai import types

    con = _cache()
    keys = [_key(t, task) for t in texts]
    found = {}
    for i in range(0, len(keys), 500):
        part = keys[i:i + 500]
        q = f"SELECT k, v FROM emb WHERE k IN ({','.join('?' * len(part))})"
        found.update({k: json.loads(v) for k, v in con.execute(q, part)})
    todo = [i for i, k in enumerate(keys) if k not in found]
    if todo and len(texts) > 1:
        print(f"   {len(texts) - len(todo)} vectors from cache, {len(todo)} to embed")

    client = get_client() if todo else None
    config = types.EmbedContentConfig(task_type=task, output_dimensionality=EMBED_DIM)
    for start in range(0, len(todo), EMBED_BATCH):
        idx = todo[start:start + EMBED_BATCH]
        contents = [types.Content(parts=[types.Part.from_text(text=texts[i])]) for i in idx]
        for attempt in range(8):
            try:
                resp = client.models.embed_content(model=EMBED_MODEL, contents=contents, config=config)
                break
            except Exception as e:
                msg = str(e)
                if is_daily_limit(msg):
                    con.close()
                    raise SystemExit("Daily Gemini embedding quota used up - run the same command again "
                                     "tomorrow; finished vectors are saved.\n" + msg[:300])
                if attempt < 7 and is_retryable(msg):
                    m = re.search(r"retry[^0-9]{0,20}(\d+(?:\.\d+)?)s", msg, re.I)
                    wait = min(int(float(m.group(1))) + 2 if m else 15 * (attempt + 1), 90)
                    print(f"   rate-limited - retrying in {wait}s")
                    time.sleep(wait)
                    continue
                con.close()
                raise
        vecs = [_normalise(list(e.values)) for e in resp.embeddings]
        if len(vecs) != len(idx):
            raise RuntimeError(f"Expected {len(idx)} embeddings, got {len(vecs)}")
        con.executemany("INSERT OR REPLACE INTO emb VALUES (?, ?)",
                        [(keys[i], json.dumps(v)) for i, v in zip(idx, vecs)])
        con.commit()
        found.update({keys[i]: v for i, v in zip(idx, vecs)})
        if len(todo) > EMBED_BATCH:
            print(f"   embedded {min(start + EMBED_BATCH, len(todo))}/{len(todo)}")
        if start + EMBED_BATCH < len(todo):
            time.sleep(BATCH_PAUSE)
    con.close()
    return [found[k] for k in keys]


# ================================================================== vector database
class VectorStore:
    """A small exact vector store: vectors in <name>.npy, texts + metadata in <name>.json.
    search = cosine similarity of the question with EVERY chunk (exact, no approximate index).
    With a few thousand chunks this takes milliseconds. Same methods as the Chroma calls used before."""

    def __init__(self, path, name):
        import numpy as np
        self.np, self.name = np, name
        self.vec_file, self.meta_file = Path(path) / f"{name}.npy", Path(path) / f"{name}.json"
        Path(path).mkdir(parents=True, exist_ok=True)
        if self.vec_file.exists() and self.meta_file.exists():
            self.vectors = np.load(self.vec_file)
            data = json.loads(self.meta_file.read_text(encoding="utf-8"))
            self.ids, self.documents, self.metadatas = data["ids"], data["documents"], data["metadatas"]
            if len(self.ids) != len(self.vectors):
                raise RuntimeError(f"{name}: files do not match - rebuild it")
        else:
            self.vectors = np.zeros((0, EMBED_DIM), dtype=np.float32)
            self.ids, self.documents, self.metadatas = [], [], []

    def count(self):
        return len(self.ids)

    def add(self, ids, embeddings, documents, metadatas):
        np = self.np
        self.vectors = np.vstack([self.vectors, np.asarray(embeddings, dtype=np.float32)])
        self.ids += list(ids); self.documents += list(documents); self.metadatas += list(metadatas)
        self._save()

    def _save(self):
        tmp_v, tmp_m = self.vec_file.with_suffix(".tmp.npy"), self.meta_file.with_suffix(".tmp")
        self.np.save(tmp_v, self.vectors)
        tmp_m.write_text(json.dumps({"ids": self.ids, "documents": self.documents, "metadatas": self.metadatas,
                                     "embed_model": EMBED_MODEL, "embed_dim": EMBED_DIM}, ensure_ascii=False),
                         encoding="utf-8")
        os.replace(tmp_v, self.vec_file)                 # replace only when both are fully written
        os.replace(tmp_m, self.meta_file)

    def query(self, query_embeddings, n_results=10, include=None):
        """Same result shape as Chroma: lists per question of documents, metadatas, distances (1 - cosine)."""
        np = self.np
        out = {"ids": [], "documents": [], "metadatas": [], "distances": []}
        if not self.ids:
            return {k: [[] for _ in query_embeddings] for k in out}
        q = np.asarray(query_embeddings, dtype=np.float32)
        q /= np.linalg.norm(q, axis=1, keepdims=True) + 1e-12
        sims = q @ self.vectors.T                          # stored vectors are already normalised
        for row in sims:
            top = np.argsort(-row)[:n_results]
            out["ids"].append([self.ids[i] for i in top])
            out["documents"].append([self.documents[i] for i in top])
            out["metadatas"].append([self.metadatas[i] for i in top])
            out["distances"].append([float(1 - row[i]) for i in top])
        return out


def get_collection(reset=False, name=COLLECTION, path=DB_DIR):
    """Open (or create) a vector store. reset=True empties it first."""
    if reset:
        for f in (Path(path) / f"{name}.npy", Path(path) / f"{name}.json"):
            f.unlink(missing_ok=True)
    return VectorStore(path, name)


def store_chunks(col, chunks, vectors):
    """Add chunks (from ingest.build_chunks) and their vectors to a collection."""
    for start in range(0, len(chunks), 500):
        part = chunks[start:start + 500]
        col.add(ids=[c["id"] for c in part], embeddings=vectors[start:start + 500],
                documents=[c["text"] for c in part], metadatas=[c["metadata"] for c in part])


# ================================================================== text generation
_model_cache = {}


def generate_json(system_instruction, prompt, temperature=0.2, models=None):
    """Ask Gemini for a JSON reply. Returns (parsed_json, model_used).
    Tries the model that worked last time first, then the others in GEN_MODELS (or `models`)."""
    model_list = list(models) if models else list(GEN_MODELS)
    key = tuple(model_list)
    preferred = _model_cache.get(key)
    order = ([preferred] + [m for m in model_list if m != preferred]) if preferred else model_list
    data, model = _generate_with(system_instruction, prompt, temperature, order)
    _model_cache[key] = model
    return data, model


def _generate_with(system_instruction, prompt, temperature, models):
    from google.genai import types

    client = get_client()
    config = types.GenerateContentConfig(
        system_instruction=system_instruction, temperature=temperature,
        response_mime_type="application/json",
        automatic_function_calling=types.AutomaticFunctionCallingConfig(disable=True))
    last_error, daily_out = None, []
    for model in models:
        for attempt in range(5):
            try:
                resp = client.models.generate_content(model=model, contents=prompt, config=config)
                text = re.sub(r"^```(?:json)?|```$", "", (resp.text or "").strip()).strip()
                return json.loads(text, strict=False), model      # strict=False: allow line breaks in strings
            except json.JSONDecodeError as e:
                last_error = e
                if attempt < 1:
                    continue                                       # ask once more
                break
            except Exception as e:
                msg, last_error = str(e), e
                if is_daily_limit(msg):                            # this model is done for today -> next model
                    print(f"   {model}: daily limit reached - trying the next model")
                    daily_out.append(model)
                    break
                no_quota = "limit: 0" in msg or "limit:0" in msg
                if is_retryable(msg) and attempt < 2 and not no_quota:
                    m = re.search(r"retry[^0-9]{0,20}(\d+(?:\.\d+)?)s", msg, re.I)
                    wait = min(int(float(m.group(1))) + 2 if m else 10 * (attempt + 1), 60)
                    print(f"   {model}: busy or rate-limited, retrying in {wait}s...")
                    time.sleep(wait)
                    continue
                print(f"   {model} not usable right now ({msg[:90].strip()}) - trying the next model")
                break
    if daily_out and len(daily_out) == len(models):
        raise SystemExit("Daily Gemini quota used up for all models - run again tomorrow (progress is saved).")
    raise RuntimeError(f"No Gemini model worked (tried {models}). Last error: {last_error}")
