# Sorting analyser API

Base URL in development (via Angular proxy): `http://localhost:4200/api`  
Direct server: `http://localhost:3000/api`

## `POST /api/sort`

Generates an **instrumented trace** for one run of a sorting algorithm.

### Request body (choose one mode)

**Random array**

| Field | Type | Description |
|-------|------|-------------|
| `algorithm` | string | One of: `bubble`, `selection`, `insertion`, `merge`, `quick`, `heap` |
| `size` | integer | Length from **2** to **200** |
| `seed` | integer | Seeds deterministic PRNG (Mulberry32) |

**Custom array**

| Field | Type | Description |
|-------|------|-------------|
| `algorithm` | string | Same as above |
| `array` | number[] | Length **2–200**, finite numbers only |

### Response `200`

```json
{
  "algorithm": "merge",
  "initialArray": [12, 45, …],
  "steps": [
    {
      "type": "compare",
      "indices": [0, 1],
      "array": […],
      "comparisons": 1,
      "swaps": 0,
      "writes": 0
    }
  ],
  "metrics": {
    "comparisons": 120,
    "swaps": 45,
    "writes": 80
  }
}
```

### Step types

- `compare` — two indices compared (`indices` length 2).
- `swap` — two indices swapped.
- `write` — merge (or similar) wrote a value at `indices[0]`.
- `partition` — quicksort pivot / range highlight (`indices`: pivot, lo, hi).
- `done` — algorithm finished; `array` is sorted.

Each step includes a full **snapshot** of the array after that operation (for animation).

### Errors

- `400` — invalid `algorithm`, `size`, `seed`, or `array`.
- `413` — trace exceeds server step limit (reduce size or pick another algorithm).
- `500` — unexpected failure.

### `GET /health`

Returns `{ "ok": true }` for readiness checks.
