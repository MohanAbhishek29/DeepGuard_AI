# DeepGuard AI — Frontend

React 18 + Vite single-page app for the DeepGuard AI backend. It shows only what the API returns: if the server is unreachable, it reports an error.

| Route | Page |
| :--- | :--- |
| `/` , `/website` | Project overview |
| `/console` | Upload, analyse, findings, measurements, history, report export |
| `/evidence-lens` | Per-modality evidence with timestamped investigator notes |

```bash
npm ci
npm run dev     # http://localhost:3000, expects the API on http://127.0.0.1:8000
npm run build   # dist/ is served by FastAPI under /dashboard/
```

Set `VITE_API_BASE` to point the app at another API origin.
