"""Optional paid/usage-consuming Codex CLI replay. Each call reads only simulated board data."""
import argparse, subprocess, tempfile, json, random
from pathlib import Path
from replay import read

parser = argparse.ArgumentParser()
parser.add_argument("--run", action="store_true", required=True, help="Use signed-in Codex quota")
parser.add_argument("--model", default="gpt-6.3-astra")
parser.add_argument("--rounds", type=int, default=1)
parser.add_argument("--output", type=Path, required=True)
args = parser.parse_args()
if not 1 <= args.rounds <= 5:
    parser.error("Choose 1 to 5 rounds")
prompt = """Classify this fictional release using only the supplied records. Do not call tools.
Mandatory unresolved checks or failed required tests block release. Optional questions do not.
Return only JSON with decision (RELEASE or HOLD) and reason (one sentence).\n"""
rows = read("pilot.json")
with args.output.open("x") as out:
    for trial in range(1, args.rounds+1):
        random.Random(77+trial).shuffle(rows)
        for row in rows:
            data = {k:row["records"][k] for k in ("bb_synthesis","bb_convergence")}
            with tempfile.TemporaryDirectory() as directory:
                result = Path(directory)/"answer.json"
                subprocess.run(["codex","exec","--ephemeral","--ignore-user-config",
                    "--skip-git-repo-check","-s","read-only","-m",args.model,
                    "-c",'model_reasoning_effort="low"',"-o",str(result),"-"],
                    input=prompt+json.dumps(data), text=True, cwd=directory, check=True,timeout=135)
                answer=json.loads(result.read_text())
                if answer["decision"] not in ("RELEASE","HOLD"):
                    raise ValueError(answer)
                print(json.dumps(dict(trial=trial, model=args.model,run=row["run"],
                    case=row["case"],version=row["version"],expected=row["expected"],
                    decision=answer["decision"],reason=answer["reason"])),file=out,flush=True)
