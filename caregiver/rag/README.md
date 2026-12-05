# Ask Rafeeq: caregiver Q&A server

The part of the Rafeeq RAG that answers caregivers' questions in the app's **Ask Rafeeq** screen.
It is a copy of the runtime files from the `knowledge_base` project, where the sources, chunking
experiments and RAGAS evaluation live.

| File | Purpose |
|---|---|
| `server.py` | Small web server for the app: `POST /ask`, `GET /health` |
| `qa.py` | Answers a question: emergency check, treatment check, retrieval, Gemini, safety layer |
| `rag_common.py` | Settings (chunk size 1024 / overlap 205, threshold 0.69), Gemini helpers, vector store |
| `vector_store/` | The knowledge base: chunk vectors (`.npy`) and chunk texts + sources (`.json`) |

## Run it

```
py -m pip install -r requirements.txt
copy .env.example .env        (then put your Gemini key in .env)
py server.py
```

Keep it running while you use the app. Phone and computer must be on the same Wi-Fi; the app finds the
server automatically (the computer running `npx expo start`, port 8000). Allow Python through the Windows
firewall on private networks if asked.

## Updating the knowledge base

Add or change sources in the `knowledge_base` project and rebuild there (`py ingest.py`, `py calibrate.py --full --apply`).
Then copy these again into this folder: `vector_store/rafeeq_kb.json`, `vector_store/rafeeq_kb.npy`, and `rag_common.py`
(it holds the calibrated thresholds).
