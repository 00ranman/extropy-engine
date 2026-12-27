#!/usr/bin/env python3
"""Verify nodes.jsonl: recompute every id, confirm every parent exists
and appears earlier in the file, and confirm the seal node's parents
are exactly the full set of preceding nodes.

Usage: python3 verify.py [path-to-nodes.jsonl]
Exit code 0 and a PASS line on success; non-zero on any failure.
"""

import hashlib
import json
import os
import sys


def node_id(node):
    body = {k: v for k, v in node.items() if k != "id"}
    canonical = json.dumps(body, sort_keys=True,
                           separators=(",", ":"), ensure_ascii=False)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()


def main():
    path = sys.argv[1] if len(sys.argv) > 1 else os.path.join(
        os.path.dirname(os.path.abspath(__file__)), "nodes.jsonl")
    nodes = []
    with open(path, encoding="utf-8") as f:
        for i, line in enumerate(f, 1):
            line = line.strip()
            if not line:
                continue
            try:
                nodes.append(json.loads(line))
            except Exception as e:
                print("FAIL: line %d is not valid JSON: %s" % (i, e))
                return 1
    seen = []
    seen_set = set()
    for i, n in enumerate(nodes):
        if node_id(n) != n.get("id"):
            print("FAIL: node %d id does not recompute: %s" % (i, n.get("id")))
            return 1
        for p in n.get("parents", []):
            if p not in seen_set:
                print("FAIL: node %d parent %s missing or not earlier" % (i, p))
                return 1
        seen.append(n["id"])
        seen_set.add(n["id"])
    seals = [n for n in nodes if n.get("type") == "seal"]
    if not seals:
        print("FAIL: no seal node found")
        return 1
    seal = seals[-1]
    idx = nodes.index(seal)
    if seal.get("parents") != [n["id"] for n in nodes[:idx]]:
        print("FAIL: seal node parents do not match the full prior set")
        return 1
    print("PASS: %d nodes verified; all ids recompute, all parents exist "
          "and appear earlier, seal parents = full prior set (%d parents)"
          % (len(nodes), len(seal["parents"])))
    return 0


if __name__ == "__main__":
    sys.exit(main())
