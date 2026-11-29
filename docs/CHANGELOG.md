# Changelog

This file is the diary. `SPEC_v3.5.md` is not. The spec states the machine. Deletions live here.

## v3.5 — 2026-09-11 (same-day: no 40, no settle bag)

Close mints. Burn anytime. Looking is a vertex. Provisional XP as a second species that auto-promotes after N days of silence is dead. `xp-mint` burns standing, not only `provisional`.

**Clocks are 5 and 10.** No months. No 30. No 40. A week is 5 days. 73 weeks. No leap day. 100 000 ticks eat the SI leftover past 24 h.

| Clock | Now | Job |
|---|---|---|
| Leak tick | **10 days** | Two 5-day weeks idle. `0.99ⁿ`. |
| H window | **10 days** | Two 5-day weeks of this till's signed cash. Training remainder 0 until then. Same *number* as leak because 10 is the unit. Different job. |
| λ / β notice | **10 days** | Web W vertex. |
| S spite cut | **5 days** | One week. |
| Reward escalation | **5 days** to 3.0× | One week. Then log to 10.0×. |
| Settle window | **gone** | Leftover from settle-as-final. |

If a room wants fresh XP out of EP, that is a haircut on XP→EP, not a two-phase mint.

---

## v3.5 — 2026-09-11 (Engineering catch-up)

Canonical engineering spec is now [`docs/SPEC_v3.5.md`](./SPEC_v3.5.md). Codex v2.1 stays signed. This is **not** Codex 3.0 and **not** spec 4.0.

The mint product did not change. `FORMULA_VERSION` in `packages/xp-mint` remains `canonical-v3.1.2`. 3.5 writes the meters, clocks, lookers, and language the letter key, FAQ arguments, `docs/DEFAULTS.md`, `docs/LETTERS.md`, `docs/IT.md`, and `packages/xp-formula` have been running on, so the parent spec stops teaching the cartoon.

### What 3.5 documents that 3.1 did not

- **Five ledger objects, not six bags.** XP, CT, EP, CAT, IT. L is this-ticket math. GT / RT / DT as bags are dead. Transfer friction δ = 0.02 is dead — nothing transfers. Cash-out is a lose-condition.
- **R = rarity. F = Frequency of Decay.** Already shipped as v3.1.2. 3.1 parent spec still said Reliability / Falsifiability. 3.5 matches the code.
- **CT_W** is community-web standing. Same readout at compatible tills. Door does not own CT. Idle leak `0.99ⁿ`.
- **H_cap Auto** from this till's signed cash. No slider. No Off on the register. Training remainder 0 until 10 days of signed tickets. `hCapFromCash`.
- **L = clip(H_cap · S · κ · CT_W · β, 0, 1).** **EP = XP · L + λ · L** (λ default 0.15), clipped to the list, burned in the sale.
- **IT = clip(H_gov · S_gov · κ · CT_W · β_gov, 0, 1).** This proposal. Burns in the tally. Not a pile. Not `XP · G`. The 5%/month IT leak is dead.
- **Two clocks.** Leak tick = 10 days. H window = 10 days of signed cash. Half-life of a mint ≈ 1.9 years. Do not mash the jobs. Do not invent a 30 or a 40 to make them look different. No settle window.
- **Lookers.** Looking is a vertex. No validator class. Self-close valid. Late mint / late burn = citation-gated NOW delta. Mint at close.
- **SignalFlow is the protocol mouth. LocalFlow is the errand face.** Own lawn mints. Overlay, not a new civilization. CAT import is opening evidence, not a throne.
- **Public language:** record / meter / till spark. Domain vs lane. Public gaps **16 live** (12 open, 4 narrowed). Do not quote 63 or 65.
- **Scratched:** CT lockup, first-validator priesthood, universal ESF, settle window, 40-day months.


### Docs

- New: `docs/SPEC_v3.5.md`.
- `docs/SPEC_v3.1.md` — deprecation banner. Body kept as history.
- `docs/GOVERNANCE_DEFAULTS.md` — CT lockup / GT / EP-decay-as-bag lines removed.
- Parent-spec pointers on IDENTITY / PSLL / QUEST_MARKET / AUTARKY retargeted to 3.5.
- Public site: Tech Spec 3.5 PDF + markdown; 3.1.2 moved to earlier editions.

### Not in this bump

- Codex 3.0 (capture notes remain unsigned).
- Spec 4.0.
- Kernel cleanup of `TokenType.DT` and CAT amount-mints in `token-economy` (specified dead; code follow-on).
- Burn-floor axiom, late-mint hop-weight, character-sheet skin, the node box as a product.

## 2026-09-07 — Public gap count


Public list is **16 live** (12 open, 4 narrowed). Three questions scratched as the wrong shape (CT lockup, validator priesthood, universal ESF). Do not quote 63 or 65. See `docs/GAPS.md` and https://extropyengine.com/open-problems.

## v3.1.2 — 2026-05-08 (Canonical Formula Labels)

### The bug

Through v3.1.1 the XP mint pipeline (`packages/xp-mint/src/index.ts`) was
fetching validator reputation and feeding it into the **R** slot of the
canonical formula:

```
XP = R × F × ΔS × (w · E) × log(1/Tₛ)
```

That reading is incoherent. XP measures entropy reduction from a single
closed loop. Every multiplier must describe the loop, not the actor's
history. Multiplying reputation into XP creates reputation laundering:
past actions inflate new mints, and reputation compounds indefinitely.
A validator with rep=10 would mint 10× the XP of a validator with rep=1
for the **same entropy reduction**. That's an aristocracy bug, not a
physics-grounded protocol.

### The fix

- **R = Rarity** (action-class scarcity / base difficulty multiplier).
  Property of the loop's domain, NOT the actor.
- **F = Frequency-of-decay** penalty (diminishing returns for repeated
  instances of the same action class). Same semantics across XP and CT.
- Reputation legitimately governs:
  - **Vote weight (V+/V-)** in loop-ledger consensus (decides *whether*
    the loop closes, not how much it mints when it does).
  - **ρ (rho)** in the CT formula — CT is explicitly identity-bearing,
    so reputation belongs there.
- Reputation does NOT enter XP minting.

### Code changes

- `packages/xp-formula/src/index.ts` — docstring updated; the formula
  itself was already correct (R = Rarity, F = Frequency).
- `packages/contracts/src/types.ts`:
  - `XPFormulaInputs.reputation` → `rarity`
  - `XPFormulaInputs.feedbackClosure` → `frequencyOfDecay`
  - `XPMintEvent.reputationFactor` → `rarityMultiplier`
  - `XPMintEvent.feedbackClosureStrength` → `frequencyOfDecay`
  - `CTFormulaInputs.context` → `capability`
  - `CTFormulaInputs.feedbackClosure` → `frequencyOfDecay`
  - `CTFormulaInputs.reputation` → `reputationDensity`
- `packages/xp-mint/src/index.ts`:
  - Removed reputation lookup from XP calculation path entirely.
  - Added per-domain `RARITY_DEFAULTS` table (governance-tunable).
  - Added `FORMULA_VERSION = 'canonical-v3.1.2'` stamp on every new mint.
  - Reputation accrual (downstream effect of earning XP) is preserved —
    validators still build rep by closing loops; the rep just doesn't
    loop back into the mint amount.
- `packages/token-economy/src/index.ts`: `/ct/mint` accepts both
  canonical (`capability`, `frequencyOfDecay`, `reputationDensity`)
  and legacy (`context`, `feedbackClosure`, `reputation`) field names
  during the rollout window.
- `scripts/test-happy-path.sh`: reads canonical fields with legacy
  fallback.
- `scripts/init-db.sql`: fresh installs come up with canonical column
  names + `formula_version` column.

### Database migration

`packages/xp-mint/migrations/002_canonical_formula_v3_1_2.sql`:

- Renames `mint.mint_events.reputation_factor` → `rarity_multiplier`
- Renames `mint.mint_events.feedback_closure_strength` → `frequency_of_decay`
- Adds `formula_version` column (NOT NULL after backfill)
- Quarantines all pre-existing rows under `formula_version='pre-canonical-v3.1.0'`
- Provides `mint.mint_events_legacy` view for any external consumer still
  reading the old column names (drop in a future migration)
- Idempotent: safe to run repeatedly

Legacy rows are NOT recomputed. The DAG is event-sourced — history is
permanent, reinterpretation happens by appending future vertices.

### Documentation correction (follow-up, 2026-05-09)

The v3.1.2 code fix landed cleanly but the human-readable docs were not
fully scrubbed in the same pass. The technical specification PDF and the
DAG Architecture Breakdown PDF both shipped under the v3.1.2 label while
still describing **R as Reliability/Reputation** and **F as Falsifiability**.
This follow-up corrects the prose to match the code:

- `docs/SPEC_v3.1.md` §6: variable table, §6.1, §6.2 rewritten. R is
  Rarity (action-class scarcity, property of the loop). F is
  Frequency-of-decay (anti-grind dampener). Falsifiability is a
  claim-quality criterion enforced separately and is not a variable in
  the XP formula.
- `docs/SPEC_v3.1.md` §1 abstract: "reliability weighting" → "action-class
  rarity weighting".
- `extropy-engine-technical-docs-v3.1.2.pdf` regenerated from corrected
  source.
- `DAG_Architecture_Breakdown.pdf` regenerated: the factor table row
  `Reputation / R / Accumulated confirmation weight of the validator's
  historical vertices` was incoherent against the v3.1.2 invariant and
  has been replaced with `Rarity / R / Action-class scarcity of the loop
  being closed. Property of the loop, not the validator.` Use cases that
  describe walking the person-DAG to compute reputation are retained but
  re-labeled as CT-side (ρ) rather than XP-side.

No math changed. No new symbols introduced. The naming-convention
invariant from `THREE_LAYER_SEPARATION.md` ("Never let reputation
re-enter XP. R is Rarity. Forever.") is now consistent across all
shipped docs.

### Math sanity check

Multiplication is commutative; the arithmetic is identical when the
formula's structure is preserved and only the source of R changes.
What changes is whose value gets multiplied in:

- Old (buggy): `R = aggregateValidatorReputation` → high-rep validators
  mint exponentially more for the same ΔS.
- New (canonical): `R = rarityForDomain(loop.domain)` → same-domain loops
  mint the same XP regardless of validator history.

Verified with `node /tmp/math_sanity.mjs` (rep=10 vs rep=1 produced 10×
ratio under the bug; canonical R produces invariance, as required).
## v3.1.1 — 2026-05-06 (Session update)

### Verified
- **Happy path integration test passes 12/12.** Full event cascade confirmed end-to-end:
  `POST /claims → claim.submitted → loop.opened → claim.decomposed → task.created×3 → task.assigned×3 → task.completed×3 → subclaim.updated×3 → claim.evaluated → loop.consensus_started → loop.closed → xp.minted.provisional → reputation.accrued → loop.settled`
- All 5 core services (epistemology-engine, signalflow, loop-ledger, reputation, xp-mint) compile cleanly under `noUnusedLocals` and `noUnusedParameters` strict mode.

### Bug fix
- **Epistemology Engine: verdict mapping.** `applyEvidence` only recognized `'confirmed'` as an affirmative verdict. Validators naturally emit `'supported'`. Both now map to confirmed in Bayesian update. Without this fix, all task completions were treated as falsifying evidence, driving posteriors to ~0.08 even when every validator agreed. Fix is in `packages/epistemology-engine/src/index.ts`.

### Infrastructure confirmed
- PostgreSQL 16 + Redis 7 stack fully operational under `docker compose up --build -d`.
- `scripts/init-db.sql` — per-service schemas with indexes, DAG edge table, event_log.
- `scripts/run-integration-test.py` — Python orchestrator for non-Docker local runs (starts all 5 services as managed subprocesses, runs 12 steps, tears down).
- `scripts/test-happy-path.sh` — shell equivalent for docker-compose deployment.

### API contracts locked (for 5 core services)
- `POST /validators` expects `{ name, type, domains }` — not `publicKey`.
- `POST /claims` expects `{ statement, domain, submitterId }` — not `content`.
- `GET /subclaims/by-claim/:claimId` — not `/claims/:claimId/subclaims`.
- Valid `EntropyDomain` values: `cognitive | code | social | economic | thermodynamic | informational`. Not `'physics'`.
- Task completion `verdict` field: `'confirmed' | 'supported'` both treated as affirmative.

### HomeFlow pilot
- `packages/homeflow/` scaffolded with full family pilot UI: setup wizard, household + member management, chores, recipes + meal plan, pantry, shopping list, dashboard.
- Google OAuth integration live. OAuth client: `192760521532-61naf99dc01rlj1c82bn95lv39js8rql`.
- `deploy-homeflow.sh` in repo root for VPS redeploy.
- `FAMILY_PILOT.md` documents the full pilot scope.

### Packages registered
- `packages/node-handshake/`, `packages/identity/`, `packages/psll-sync/`, `packages/quest-market/`, `packages/validation-neighborhoods/` added to npm workspaces in `package.json`.

---

## v3.1 — 2026-05-01 (Canonical)

### Vision
- Established **Digital Autarky** as the canonical framing: edge intelligence + protocol minimalism.

### Architecture
- **Redefined** `epistemology-engine`. The package and name are preserved. v3.0 read it as a central decomposition service; that reading was wrong. v3.1 recognizes it for what it always was: the mesh's emergent peer-review system, surfaced as a witness and aggregation layer over reputation-weighted validation activity. Decomposition itself moves to personal AI at the edge. See `SPEC_v3.1.md` §13.4 and `packages/epistemology-engine/README.md`.
- **Added** four new services: `identity/`, `psll-sync/`, `quest-market/`, `validation-neighborhoods/`.
- **Added** sandbox **`node-handshake/`** package: the proof-of-concept node-to-node communication layer for VPS↔local laptop testing. See `docs/VPS_NODE.md`.
- **Decision finalized:** native substrate, built end-to-end. Not a hApp on Holochain or any other framework.
- **Borrowed patterns** (re-implemented natively, credit given):
  - Holochain source chain → **Personal Signed Local Log (PSLL)**
  - Holochain neighborhood DHT → **Validation Neighborhoods**
  - Holochain zomes/DNA → **Rule Modules**

### Identity
- **Mandatory** hybrid identity layer: OAuth + on-device KYC + ZKP DID.
- Per-context nullifiers for Sybil resistance.
- Threshold-keyed governance reveal (provisional 7-of-12 ecosystem validators).

### Operational model
- **Micro-quest marketplace** is now first-class: 2–5 minute do-it-now tasks.
- **Dynamic reward escalation** (provisional curve: linear 1.0×→3.0× over 7d, log to cap 10.0×).
- **Volunteer micro-validation** via 1/10th blind slices is the default validation primitive.

### Documentation
- 63 open engineering gaps enumerated across 13 categories in `GAPS.md`.
- New companion specs: `IDENTITY.md`, `PSLL.md`, `QUEST_MARKET.md`, `GOVERNANCE_DEFAULTS.md`.
- All provisional defaults marked governance-tunable.

### Sandbox / Testing
- **Added** `docs/VPS_NODE.md` describing the sandbox-node deployment posture honestly: this is a live engineering testbed, not a hardened production deployment.
- **Added** `tools/node-handshake/test-handshake.sh` end-to-end harness for exercising the VPS↔local laptop handshake.

### Housekeeping
- `docs/SPEC_v3.0_DEPRECATED.md` added as a tombstone explaining why v3.0 was superseded and how v3.1 corrects the reading of the epistemology engine.
- Updated root README to reflect personal-AI handshake model, redefined epistemology engine, and Digital Autarky.

## v3.0 — prior

Superseded. See `SPEC_v3.0_DEPRECATED.md` (when archived).
