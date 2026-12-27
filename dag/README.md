# The Open DAG

This is a live, public, append-only DAG: a graph of receipts, started
2026-12-27 with a 28-node genesis that anyone can check and anyone can
add to.

**Randall S. Gossett is not in charge of this graph.** He started this
copy of it. Nobody is in charge of it. There is no gatekeeper, no
approval queue for the format, and no canonical copy: fork it, copy it,
append to your copy, and it is the same graph wherever the ids match.

## What is in the genesis

`nodes.jsonl`, 28 nodes:

- 1 genesis node (no parents)
- 21 paper nodes: the published catalog of Randall S. Gossett
  (ORCID 0009-0003-1137-0664), each carrying its Zenodo DOI as evidence
- 4 repo-head nodes: the HEAD commits of `00ranman/extropyengine.com`
  (`be82b48`), `00ranman/extropy-engine` (`a6c3b89`), `00ranman/homeflow`
  (`8abc8bd`), and `mreflow/control-center` (`d13e79e`) on 2026-12-27
- 1 supporter-count node: count 1, as verified on 2026-12-26 against
  Stripe by the supporter-counter refresh
- 1 seal node whose parents are all 27 preceding nodes, attesting the
  genesis was verified against the listed sources on 2026-12-27

A node is a receipt for a claim, not proof the claim is true. The
evidence links are there so you can check, and checking is the job.

**No XP is minted by any of these nodes, to Randall or to anyone.**
There are no balances in this graph, no transfers, and no cash-out.
The DAG is the ledger; quantities are computed from it by readers,
under the published spec, they are never written into it as balances.

## Add a node (copy-paste)

You do not need permission. You need a fork and one appended line.

```bash
# 1. Fork this repo on GitHub, then clone your fork and enter it:
cd extropy-engine/dag

# 2. Append your node (evidence and parents can repeat;
#    omit --parents to build on the current last node):
python3 add_node.py --type claim --actor "Your Name" \
    --claim "The statement you are putting on the record" \
    --evidence "https://example.org/your-receipt"

# 3. Check the whole graph still verifies:
python3 verify.py

# 4. Commit nodes.jsonl and open a pull request back to this repo.
```

Your node can parent any earlier node, not just the last one: parent the
paper you are answering, the repo head you measured, the claim you are
correcting. If a claim in the graph is wrong, do not edit it out; add a
node that says so and parents it. The correction is a node too.

Format details, the id recipe, and the rules are in [SPEC.md](SPEC.md).
The genesis was generated deterministically from its listed sources, so
anyone can rebuild the same 28 nodes from the same sources and confirm
the genesis file was not quietly rewritten.

## Verify the genesis yourself

```bash
python3 verify.py
# PASS: 28 nodes verified; all ids recompute, all parents exist and
# appear earlier, seal parents = full prior set (27 parents)
```
