# Extropy Engine DAG — format spec (v0.1, 2026-12-27)

The DAG is the ledger. It is a public, append-only directed acyclic graph
of nodes, stored as one JSON object per line in `nodes.jsonl`.

## Node format

Every node is a single-line JSON object with at least these fields:

| field | meaning |
|---|---|
| `id` | sha256 hex of the canonical JSON of the node without the `id` field |
| `parents` | array of node ids this node builds on. The genesis node has `[]`. Every other node's parents must already exist earlier in the file. |
| `type` | what kind of node it is: `genesis`, `paper`, `repo_head`, `supporter_count`, `claim`, `check`, `seal`, or a new type you define in your node |
| `timestamp` | UTC ISO 8601, e.g. `2026-12-27T23:06:33Z` |
| `actor` | who made the node |
| `claim` | the statement this node is a receipt for |
| `evidence` | array of URLs or repo refs (e.g. `github:owner/repo@sha`) a reader can check the claim against |

Extra fields are allowed. Unknown fields must be preserved, never stripped.

## Canonical JSON and ids

`id = sha256( json.dumps(node_without_id, sort_keys=True, separators=(",", ":"), ensure_ascii=False).encode("utf-8") )`, hex digest.

Because each id covers its parents' ids, changing any earlier node changes
every id downstream of it. Tampering shows itself.

## Rules

1. Append only. Never edit or delete a line that is already in the graph.
   If a claim turns out wrong, add a new node that says so and parents the
   wrong one.
2. A parent must appear earlier in the file than its child.
3. A `seal` node is a second mark on the same lines: its parents are the
   full set of nodes it attests to, in file order. A seal attests that the
   listed nodes were checked against their evidence. It does not make any
   claim in them true.
4. A node is a receipt for a claim, not proof the claim is true. Reading
   the evidence is the reader's job.
5. No node mints anything. There are no balances in this graph, no
   transfers, and no cash-out. Standing, XP, and every other Engine
   quantity are computed from the graph by whoever is reading it, under
   the published Engine spec (SPEC v3.5, DOI 10.5281/zenodo.24520409);
   nothing in `nodes.jsonl` is itself a balance.

## Verifying

```
python3 verify.py
```

recomputes every id, confirms every parent exists and appears earlier,
and confirms the seal node's parents match the full prior set.

## Forks

Anyone may copy `nodes.jsonl` and keep appending. Two copies that share a
prefix share history; a node whose parents are in both is in both. There
is no canonical copy and no gatekeeper deciding which copy counts.
