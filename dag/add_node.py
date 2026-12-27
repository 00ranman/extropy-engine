#!/usr/bin/env python3
"""Append one node to nodes.jsonl.

Anyone may add a node. No account, no permission, no gatekeeper: if the
node follows the format and verify.py passes, it belongs in the graph.

Usage:
  python3 add_node.py --type claim --actor "Your Name" \
      --claim "What you are putting on the record" \
      --evidence "https://example.org/receipt" \
      --parents <parent-node-id> [<parent-node-id> ...]

--evidence and --parents may each be given more than once. If --parents
is omitted, the node is parented on the current last node in the file.
Then run: python3 verify.py
"""

import argparse
import datetime
import hashlib
import json
import os
import sys


def node_id(node_without_id):
    canonical = json.dumps(node_without_id, sort_keys=True,
                           separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--type", required=True, help="node type, e.g. claim, paper, check, seal")
    ap.add_argument("--actor", required=True, help="who is making this node")
    ap.add_argument("--claim", required=True, help="the statement this node is a receipt for")
    ap.add_argument("--evidence", action="append", default=[],
                    help="URL or repo ref backing the claim; repeatable")
    ap.add_argument("--parents", action="append", default=[],
                    help="parent node id; repeatable. Default: last node in the file")
    ap.add_argument("--file", default=os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "nodes.jsonl"))
    args = ap.parse_args()

    existing = []
    if os.path.exists(args.file):
        with open(args.file, encoding="utf-8") as f:
            existing = [json.loads(l) for l in f if l.strip()]
    known = {n["id"] for n in existing}
    parents = args.parents or ([existing[-1]["id"]] if existing else [])
    for p in parents:
        if p not in known:
            print("FAIL: parent %s not found in %s" % (p, args.file))
            return 1
    node = {
        "parents": parents,
        "type": args.type,
        "timestamp": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
        "actor": args.actor,
        "claim": args.claim,
        "evidence": args.evidence,
    }
    node["id"] = node_id(node)
    with open(args.file, "a", encoding="utf-8") as f:
        f.write(json.dumps(node, sort_keys=True, ensure_ascii=False) + "\n")
    print(node["id"])
    return 0


if __name__ == "__main__":
    sys.exit(main())
