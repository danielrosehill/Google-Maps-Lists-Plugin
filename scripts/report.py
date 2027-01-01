#!/usr/bin/env python3
"""Find what could be tidied in a lists backup (JSON made by the back-up-lists skill). Read-only.

  python3 report.py backup.json          # text
  python3 report.py backup.json --json
"""
import collections, json, re, sys


def report(d):
    idx, lists = d.get("index", []), [x for x in d.get("lists", []) if x.get("items") is not None and not x.get("error")]
    names = collections.Counter(x["name"] for x in idx)
    where, label = collections.defaultdict(list), {}
    for l in lists:
        for i in l["items"]:
            key = i.get("fid") or f"{i['name']}@{i.get('lat')},{i.get('lng')}"
            where[key].append(f"{l['name']} ({l['count']})"); label[key] = i["name"]
    pin = re.compile(r"^(Dropped pin|-?\d+\.\d+\s*,\s*-?\d+\.\d+|\d+°.*)$")
    return {
        "lists_in_index": len(idx), "lists_backed_up": len(lists),
        "not_backed_up": [f"{x['name']}: {x['error']}" for x in d.get("lists", []) if x.get("error")],
        "incomplete": [f"{l['name']}: {len(l['items'])} of {l['count']}" for l in lists if len(l["items"]) != l["count"]],
        # two places in one list can't share an id: the location of one of them is wrong
        "wrong_location": [f"{l['name']}: {' = '.join(i['name'] for i in l['items'] if i.get('fid') == k)}" for l in lists
                           for k, c in collections.Counter(i.get("fid") for i in l["items"]).items() if k and c > 1],
        "unconfirmed_location": [f"{l['name']}: {i['name']}" for l in lists for i in l["items"] if i.get("unconfirmed")],
        "same_name": {n: c for n, c in names.items() if c > 1},
        "empty": [x["name"] for x in idx if x["count"] == 0],
        "one_place": [x["name"] for x in idx if x["count"] == 1],
        "in_several_lists": {label[k]: v for k, v in where.items() if len(v) > 1},
        # a business shows a rating or a category; a saved address or pin does not
        "addresses_or_pins": [f"{l['name']}: {i['name']}" for l in lists for i in l["items"]
                              if pin.match(i["name"]) or not (i.get("detail") and re.search(r"\(\d|store|shop|\|", i["detail"], re.I))],
    }


if __name__ == "__main__":
    r = report(json.load(open(sys.argv[1], encoding="utf-8")))
    if "--json" in sys.argv:
        print(json.dumps(r, ensure_ascii=False, indent=1)); sys.exit()
    for k, v in r.items():
        print(f"\n{k.replace('_', ' ')}: {v if isinstance(v, int) else len(v)}")
        for x in (v.items() if isinstance(v, dict) else v if isinstance(v, list) else []):
            print("  -", f"{x[0]}: {x[1] if isinstance(x[1], int) else ', '.join(x[1])}" if isinstance(x, tuple) else x)
