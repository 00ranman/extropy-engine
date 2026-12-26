# `@extropy/localflow`

LocalFlow is a free, local driver network coordination service — a DFAO vertical built on the Extropy Engine.

## What It Does

- Connects clients who need rides, grocery runs, or local errands with trusted nearby drivers
- Clients and drivers arrange and agree on terms directly — no platform fee, no surge pricing
- Every completed task silently emits DAG events to the Extropy Engine for empirical coordination data collection
- Users never see XP, EP, or DAG terminology — it is a matchmaking app from their perspective

## How It Fits the Extropy Engine

Each completed task is a **loop** in the Extropy Engine sense:

```
Client posts task → LOOPOPEN vertex written
Driver accepts
Driver completes task
Client confirms → LOOPCLOSE + XPMINT_PROVISIONAL (can be zero)
Lookers attach later. Burn anytime. No settle window.
```

The client and driver appear on this two-party delivery record.

**Prototype limit.** The [confirm route](src/routes/tasks.ts) calls [emitLoopClose](src/dag.ts) on a completed task. This path passes the errand class to SignalFlow without an instrument reading. [SignalFlow](../signalflow/src/lib.ts) can supply a positive class estimate. A provisional event on this path does not establish that someone ran the agreed test or inspected a later delivery.

## What was verified?

The steps above describe the package events. At the protocol level, confirmation attests to a measured result. A signature alone cannot establish ΔS. If the order arrived short, the delivery is unresolved. The person who counted the items can still have done a complete inspection. Check the next order even after a perfect delivery. A fresh inspection can earn its own XP for verified uncertainty reduced. Reusing an earlier count adds no evidence.

See [the live meter](https://extropyengine.com/math#inspection) for the protocol formula and [the example](https://extropyengine.com/demo/run-a-claim/#inspection) for the difference between the two claims.

## Where the calculation lives

[`src/xp.ts`](src/xp.ts) passes supplied ΔS to SignalFlow. [The shared calculation](../xp-formula/src/index.ts) uses XP = R × F × ΔS × (w · E) × log(1/Tₛ). The slam window caps the log term at 0.3 with the default λ of 0.001 per second and 300-second cap. F is Frequency of Decay. It discounts repeated work in a class.

## API

| Method | Path | Description |
|--------|------|-------------|
| POST | `/users` | Register client or driver |
| GET | `/users/:id` | Get user |
| GET | `/users/zone/:zone/drivers` | List drivers in zone |
| POST | `/tasks` | Open a task (LOOPOPEN) |
| GET | `/tasks/:id` | Get task |
| GET | `/tasks/open/:zone` | Open tasks in zone |
| PATCH | `/tasks/:id/accept` | Driver accepts |
| PATCH | `/tasks/:id/complete` | Driver marks done |
| PATCH | `/tasks/:id/confirm` | Client confirms receipt. See the prototype limit above. |
| GET | `/tasks/:id/dag` | DAG audit trail for task |
| GET | `/health` | Liveness |
| GET | `/mesh/vertices` | All DAG vertices (internal only) |

## Port

`4030` — consistent with extropy-engine service port conventions.

## Development

```bash
pnpm --filter @extropy/localflow dev
```

## Testing

```bash
pnpm --filter @extropy/localflow test
```

## Status

Prototype. In-memory store only. Production path:
- Replace `store.ts` with Postgres via the existing extropy-engine DB layer
- Wire `dag.ts` to publish to Redis pubsub → `dag-substrate` (port 4008)
- Add Auth middleware using the existing `identity` service (port 4101)
- Add a `docker-compose` service entry at port 4030
