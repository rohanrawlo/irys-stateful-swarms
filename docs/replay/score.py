"""Verify every saved answer has a matching case and score it against the preset key."""
from replay import read, HERE
import json

def score(rows, label):
    for version in ["original", "patched"]:
        group = [r for r in rows if r["version"] == version]
        print(label, version, sum(r["decision"]==r["expected"] for r in group), "of", len(group))

cases = {c[0]:c[2] for c in read("cases.json")}
pilot = {row["run"]:row for row in read("pilot.json")}
assert len(pilot)==len(cases)*2
assert {(r["case"],r["version"]) for r in pilot.values()}=={(k,v) for k in cases for v in ("original","patched")}
for r in pilot.values():
    assert r["expected"] == cases[r["case"]]
for mode in ("summary","full"):
    score([dict(**r,decision=r[mode]["decision"]) for r in pilot.values() if mode in r],mode)
rows = [json.loads(line) for line in (HERE/"repeats.jsonl").read_text().splitlines()]
for r in rows:
    assert all(r[k] == pilot[r["run"]][k] for k in ("case","version","expected"))
    assert r["decision"] in ("HOLD","RELEASE")
assert len(rows)==2*len(pilot)
for trial in (1,2):
    group = [r for r in rows if r["trial"]==trial]
    assert {r["run"] for r in group} == set(pilot)
    score(group, "summary text round "+str(trial))
