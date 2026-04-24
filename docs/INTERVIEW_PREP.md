# Sorting analyser — interview prep

Use this doc to explain the project to interviewers and anticipate follow-up questions.

---

## 1. One-sentence pitch

A **full-stack sorting visualiser**: the **Node/Express backend** runs a real sort and returns a **trace** (every compare/swap/write as array snapshots + counters); the **Angular frontend** **plays** that trace on a bar chart and shows **metrics**.

---

## 2. What exists in the repo (big picture)

| Layer | Role |
|--------|------|
| **`server/`** | Express app, **instrumented** sort implementations, **`POST /api/sort`**, **`GET /health`**, **`GET /`** (short info JSON). |
| **`client/`** | Angular app: **visualiser** page, **HTTP client** to API, **playback** (index into trace + optional `setInterval`). |
| **`client/proxy.conf.json`** | Dev: browser calls `/api` on **4200** → proxied to **3000**. |
| **`API.md`** | HTTP contract. |
| **CI** (`.github/workflows`) | Builds + server tests. |

Sorting correctness lives on the **server**; the UI only **renders** precomputed steps.

---

## 3. Walkthrough (step by step)

**A — User picks options**  
Algorithm, array **size**, and **seed** are bound with **`[(ngModel)]`**. **Seed** + **size** build a **reproducible** random array on the server (Mulberry32), so you can rerun the **same input** for different algorithms.

**B — “Generate trace”**  
The component calls `SortApiService.runSort({ algorithm, size, seed })`, an **`HttpClient.post`** to **`/api/sort`** via `environment.apiBase` (usually `'/api'`).

**C — Backend**  
`POST /api/sort` validates **`algorithm`**, **`size`/`seed`** or custom **`array`**, caps size/steps, then **`runSort(algorithm, values)`**. Each sort uses a **`TraceCollector`**: on **compare**, **swap**, **write**, it appends a **step** with a **full array copy** and running **comparisons / swaps / writes**.

**D — Response**  
JSON: **`initialArray`**, **`steps[]`**, **`metrics`**. Each step: **`type`** (`compare`, `swap`, `write`, `partition`, `done`), optional **`indices`**, **`array`** snapshot.

**E — UI playback**  
**`stepIndex`**: **`-1`** → **`initialArray`**; else **`steps[stepIndex].array`**. **Play** uses **`setInterval`** to increment `stepIndex`. **Bar colours** from **`barState(i)`** using current step **`type`** and **`indices`** (final **`done`** → all sorted).

---

## 4. Important code concepts

- **Separation of concerns**: instrumentation + sort on **server**; client = **visualisation + state**.
- **Trace-style log**: **list of states** instead of recomputing sort in the browser.
- **Angular**: standalone component, **`inject()`**, **`HttpClient`**, **`FormsModule`**, RxJS **`Observable`**.
- **Express**: router, JSON parser, **CORS**, validation, status codes (400, 413, 500).
- **TypeScript** shared trace shapes (client + server, duplicated as planned).
- **Dev proxy**: same-origin **`/api`** in dev.
- **Deterministic RNG**: **seed** for **fair algorithm comparison** on identical data.

---

## 5. UI design

- **Layout**: Visualiser route → **controls** (algorithm, size, seed, generate) → **playback** (after trace) → **bar chart**.
- **Bars**: flex row; height ∝ value / **`maxValue`** for current snapshot.
- **Colours**: CSS classes (compare, swap, write, partition, sorted) via **`barState`**.
- **Accessibility**: `aria-label` on regions, **`role="alert"`** for errors.
- **Complexity hints**: static **`ALGORITHM_INFO`** map (educational).

---

## 6. How the selected algorithm is known

- Component property **`algorithm`** typed as **`SortAlgorithm`**.
- **`<select [(ngModel)]="algorithm">`**; options from **`SORT_ALGORITHMS`**.
- That string is sent in the POST body; server validates with **`isSortAlgorithm`** and dispatches **`runSort`**.

---

## 7. Speed — how it works and how to go slow

- **Speed is client-only.** Backend returns **all steps at once**; it does **not** stream or throttle.
- **Play** uses **`speedMs`** in **`setInterval`** (see `visualiser.component.ts`: `Math.max(5, this.speedMs)` between steps).
- Slider **`min="5"` `max="400"`** in the template: **larger ms = slower** playback. **400 ms/step** is the slowest **Play** in the default UI; **5 ms** is very fast.
- **Best for studying each operation**: **Step forward** / **Step back** (one step per click, no timer).
- **Note**: Changing **`speedMs`** while **Play** is running may not apply until **Pause** then **Play** again (interval not recreated on slider move).
- **Even slower auto-play**: increase slider **`max`** (e.g. `2000`) in `visualiser.component.html`.

---

## 8. Comparing algorithms with this tool

1. Same **size** + **seed** (or same **`array`** via API).
2. Generate algorithm A; note **final metrics** and **step count**.
3. Switch algorithm, generate again.
4. Compare **comparisons / swaps / writes**, **trace length**, and **visual patterns** (e.g. bubble: many adjacent compares; merge: many **writes**; quick: **partition** highlights).

You are comparing **operation counts** and **behaviour**, not wall-clock time in the browser.

---

## 9. APIs

| Method | Path | Purpose |
|--------|------|--------|
| **GET** | `/` | Short JSON describing the service. |
| **GET** | `/health` | Liveness. |
| **POST** | `/api/sort` | `{ algorithm, size, seed }` or `{ algorithm, array }` → trace + metrics. |

See **`API.md`** and **`server/src/routes/sort.routes.ts`** for errors and limits.

---

## 10. Likely cross-questions

**Why server-side sort?**  
Single source of truth, testable instrumentation, same API for any client.

**Isn’t full array per step heavy?**  
Yes — simplicity vs bandwidth. Capped **size** and **step count**. At scale: **deltas** or streaming.

**Could you fake the trace?**  
You could, but here the sort **emits** real steps via **`TraceCollector`**.

**Why `partition` step type?**  
Highlight pivot/range for quicksort without overloading `compare`.

**CORS / proxy?**  
Dev proxy → same origin. Prod: same host or **`apiBase`** + CORS.

**How add a new algorithm?**  
Implement with **`TraceCollector`**, register in **`runners`**, extend **`SORT_ALGORITHMS`** on server and client, add UI label.

**Testing?**  
Node tests on trace output (sorted array, `done` step); extend with metric/step-type checks.

**Angular + `setInterval`?**  
Zone.js triggers change detection on timer; mention **NgZone** only if discussing optimisation.

---

## 11. Closing story (30 seconds)

“I built a **trace-based** sorting visualiser: Express runs **instrumented** classic sorts and returns **every compare/swap/write** with **array snapshots** and **counters**. Angular **doesn’t sort**; it **indexes** into that trace for **step/play** mode and **colours** bars by step type. I used a **seeded** random array for **fair comparison** between algorithms on the same input, and **documented** the API in **`API.md`**.“

---

## Key file references

| Topic | Location |
|--------|-----------|
| HTTP sort endpoint | `server/src/routes/sort.routes.ts` |
| Trace recording | `server/src/sorts/trace-collector.ts` |
| Algorithm implementations | `server/src/sorts/*.ts` |
| Dispatch map | `server/src/sorts/index.ts` |
| Angular API call | `client/src/app/core/services/sort-api.service.ts` |
| Playback + speed | `client/src/app/features/visualiser/visualiser.component.ts` |
| Template + slider | `client/src/app/features/visualiser/visualiser.component.html` |
