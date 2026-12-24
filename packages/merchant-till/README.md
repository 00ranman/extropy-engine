# Two-till demo

Not a VM. Two shops in one process so you can see the receipts.

```bash
node packages/merchant-till/till.mjs
```

Prints:

1. Oak Grocery + Spin Laundromat on **base CT** (same standing).
2. Laundry **wraps** — grocery does not inherit.
3. Grocery **joins** the wrap (cooperative).
4. Laundry **cash-wraps** — κ = 0, overlay dies, XP still exists.
5. Grocery **parks H** — vertex on the house, cash-only ticket.
6. Control cart with no overlay.

Formula used:

```
CT_W = clip(U · ρ_W · C · P · (1 − F), 0, 1)
L     = clip(H_cap · S · κ · CT_W · β, 0, 1)
EP    = (XP + λ) × L
touch = min(EP, listPrice × H_cap)
cash  = listPrice − touch
```

The demo reports raw EP and the applied `overlayTouch` separately. The sale endpoint returns the applied amount in `spark.EP`. For a 20 ticket and a 0.5 house cap, at most 10 can be applied. An explicit zero cap leaves all 20 due.

No wallet. EP burned on every ticket. Not payroll.
