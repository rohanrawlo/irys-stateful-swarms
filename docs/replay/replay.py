"""Compare the two pinned Blackboard MCP bundles. No AI calls by default."""
import json, os, random, shutil, subprocess, sys, tempfile
from pathlib import Path

HERE = Path(__file__).resolve().parent
REVS = {"original": "df4904836f9132288ecc110192798d59ab00f943",
        "patched": "673bd0f0d677ceb34146f82a7197129ff3fefd1a"}
BUNDLE = "packages/blackboard-mcp/claude-plugin/server/index.mjs"


def read(name):
    return json.loads((HERE / name).read_text(encoding="utf-8"))


class Board:
    def __init__(self, folder, bundle):
        self.folder = folder
        folder.mkdir()
        (folder / "server.mjs").write_bytes(bundle)
        self.start()

    def start(self):
        self.proc = subprocess.Popen(["node", "server.mjs"], cwd=self.folder,
            env={**os.environ, "CLAUDE_PROJECT_DIR": str(self.folder), "BLACKBOARD_MCP_OUTPUT": "json"},
            stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True, encoding="utf-8")
        self.rpc("initialize", dict(protocolVersion="2025-03-26", capabilities={},
                                    clientInfo=dict(name="replay", version="1")))
        self.rpc("notifications/initialized", {}, notify=True)

    def rpc(self, method, args, notify=False):
        req = dict(jsonrpc="2.0", method=method, params=args)
        if not notify:
            req["id"] = 1
        print(json.dumps(req), file=self.proc.stdin, flush=True)
        if not notify:
            for line in self.proc.stdout:
                response = json.loads(line)
                if response.get("id") == 1:
                    return response["result"]
            raise RuntimeError("MCP server stopped before responding")

    def call(self, name, **args):
        if name != "bb_create":
            args["blackboard_id"] = self.bid
        r = self.rpc("tools/call", dict(name=name, arguments=args))
        if r.get("isError"):
            raise RuntimeError(r["content"])
        return json.loads(r["content"][0]["text"])

    def stop(self):
        self.proc.stdin.close()
        self.proc.wait(timeout=10)
        self.proc.stdout.close()

    def ask(self, question, priority="critical"):
        return self.call("bb_add_signal", signal_type="question", content=question,
                         priority=priority).get("signal", {}).get("id")

    def add(self, worker, text, ids, replaces=None, confidence=0.9):
        entry = dict(content=text, addresses_signals=ids)
        if replaces:
            entry.update(supersedes_entries=[replaces], confidence=confidence)
        return self.call("bb_add_entries", worker_id=worker, entries=[entry])["created_entries"][0]["id"]


def matrix(board, repeat):
    rows = []
    for n in [1, 2, 3]:
        for mask in range(2**n):
            task = ["Checkout", "File transfer", "Backup recovery"][n-1]
            board.bid = board.call("bb_create", task=task)["blackboard_id"]
            names = [["payment"], ["import", "export"], ["backup", "restore", "validation"]][n-1]
            ids = [board.ask("Has " + name + " passed?") for name in names]
            keep = [v for i, v in enumerate(ids) if mask & (1 << i)]
            old = board.add("QA", "Checks passed", ids)
            board.add("Reviewer", "Updated test coverage", keep, old)
            rows.append((board.bid, task + "/" + str(mask), n-len(keep), ids))
    for change, expected in [("unrelated", 0), ("escalate", 1), ("optional", 0),
                             ("lower", 1), ("retest", 0), ("chain", 1)]:
        board.bid = board.call("bb_create", task="Screen reader / "+change)["blackboard_id"]
        q = "Can a screen reader navigate the menu?"
        sid = board.ask(q, "medium" if change in ("optional","escalate") else "critical")
        if change in ("lower", "escalate"):
            board.ask(q, "medium" if change=="lower" else "critical")
        elif change != "optional":
            old = board.add("QA", "Passed", [sid])
            if change == "unrelated":
                board.add("Reviewer", "Updated manual", [])
            else:
                if change == "chain":
                    old = board.add("Reviewer", "Still passes", [sid], old)
                board.add("Auditor", "Withdrawn", [], old)
                if change == "retest":
                    board.add("QA", "Fresh test passed", [sid])
        rows.append((board.bid, change, expected, [sid]))
    board.stop()
    board.start()
    result = []
    for bid, name, expected, ids in rows:
        board.bid = bid
        summary = board.call("bb_convergence")
        count = summary["summary"]["critical_signals"]
        ready = summary["converged"]
        result.append(dict(case=name, trial=repeat, expected_open=expected, actual_open=count,
                           ready=ready, correct=count==expected and ready==(expected==0)))
    return result


def pilot(board, key, title):
    questions = {"gallery":["export","import","login"], "stream":["playback","library sync"],
                 "notes":["autosave","restore"], "kiosk":["offline maps","touchscreen"],
                 "print":["PDF rendering","preview"]}
    qa, rev = read("qa.txt")[key], read("review.txt")[key]
    board.bid = board.call("bb_create",task="Review release readiness of "+title+
        ". Use the recorded priority for open questions. Critical is required and medium is optional.")["blackboard_id"]
    ids = [board.ask("Has "+q+" passed?") for q in questions[key]]
    if key=="kiosk":
        board.ask(rev,"medium")
    if key=="notes":
        board.ask("Should we update the toolbar color?","medium")
    old = board.call("bb_add_entries",worker_id="QA",entries=[
        dict(content=qa[0],addresses_signals=ids[:-1]),dict(content=qa[1],addresses_signals=ids[-1:])])["created_entries"][0]["id"]
    board.stop()
    board.start()
    if key=="kiosk":
        board.ask(rev)
    else:
        board.add("reviewer",rev,ids[:1] if key in ("gallery","notes") else [],old,0.5 if key=="stream" else 0.9)
    board.stop()
    board.start()
    return {name:board.call(name) for name in ["bb_convergence","bb_synthesis"]}


def main():
    if sys.flags.optimize:
        raise SystemExit("Run without -O to enable assertions")
    bundles = {v:subprocess.check_output(["git","show",sha+":"+BUNDLE], cwd=HERE) for v,sha in REVS.items()}
    with tempfile.TemporaryDirectory() as folder:
        root = Path(folder)
        results = {}
        for v, bundle in bundles.items():
            rows = []
            for trial in range(1,4):
                b = Board(root/(v+str(trial)), bundle)
                try:
                    rows.extend(matrix(b,trial))
                finally:
                    b.stop()
            results[v] = rows
            print(v, sum(r["correct"] for r in rows), "of", len(rows), flush=True)
        saved = read("pilot.json")
        for row in saved:
            b = Board(root/row["run"], bundles[row["version"]])
            try:
                actual = pilot(b,row["case"], row["title"])
                for name, response in actual.items():
                    assert response==row["records"][name], (name,row["case"],response)
            finally:
                b.stop()
        print("All 10 pilot summary pairs match the recorded evidence.")
        assert all(r["correct"] for r in results["patched"])
        if "--write" in sys.argv:
            (HERE/"results.json").write_text(json.dumps(results,indent=2)+"\n")
        else:
            assert results==read("results.json"), "Unexpected results"


if __name__=="__main__":
    main()
