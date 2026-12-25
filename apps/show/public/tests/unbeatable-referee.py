"""An independent referee for `unbeatable`: plays whole games against the published
program on a real processor and judges every position with its own rules.
usage: unbeatable-referee.py PROGRAM GAMES_PER_OPPONENT JUNK_INPUTS WORKERS
ours:  python3 unbeatable-referee.py ./unbeatable 2000 1000 6"""
import json, multiprocessing, random, subprocess, sys, time
PROGRAM, GAMES, JUNK, WORKERS = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
SEED = 20261224

def ask(moves):
    t = time.perf_counter()
    r = subprocess.run([PROGRAM, moves], capture_output=True, timeout=30)
    return r.returncode, r.stdout.decode("ascii"), time.perf_counter() - t

def four(board, who):  # board[column] is a list from the bottom up
    at = lambda c, r: 0 <= c < 7 and 0 <= r < len(board[c]) and board[c][r] == who
    return any(at(c, r) and all(at(c + i * dc, r + i * dr) for i in range(4))
               for c in range(7) for r in range(6) for dc, dr in ((1, 0), (0, 1), (1, 1), (1, -1)))

def drop(board, column, who):
    assert 0 <= column < 7 and len(board[column]) < 6, f"illegal column {column + 1} by {who}"
    board[column].append(who)

def wins(board, who):
    found = []
    for c in range(7):
        if len(board[c]) < 6:
            board[c].append(who)
            if four(board, who): found.append(c)
            board[c].pop()
    return found

def game(job):
    kind, n = job
    rng = random.Random(f"{SEED}-{kind}-{n}")
    board, mine, earlier, slowest, runs = [[] for _ in range(7)], "", "", 0.0, 0
    while True:
        code, out, took = ask(mine); runs += 1; slowest = max(slowest, took)
        lines = out.split("\n")
        assert code == 0 and len(lines) == 3 and lines[2] == "", (mine, code, out)
        theirs, says = lines[0], lines[1]
        assert len(theirs) == len(mine) + 1 and theirs[:-1] == earlier, (mine, out)
        earlier = theirs
        drop(board, int(theirs[-1]) - 1, "M")
        if four(board, "M"):
            assert says == "I win.", (mine, out)
            return kind, "machine", len(mine), slowest, runs, mine
        assert says == "Your move.", (mine, out)
        free = [c for c in range(7) if len(board[c]) < 6]
        pick = rng.choice(free)
        if kind == "careful":  # win if possible, else block a winning reply
            pick = (wins(board, "H") or wins(board, "M") or [pick])[0]
        drop(board, pick, "H"); mine += str(pick + 1)
        if four(board, "H"): return kind, "human", len(mine), slowest, runs, mine
        if all(len(c) == 6 for c in board): return kind, "draw", len(mine), slowest, runs, mine

def junk(n):
    rng = random.Random(f"{SEED}-junk-{n}")
    text = "".join(rng.choice("1234567" * 6 + "089abc -+.\n\t#é") for _ in range(rng.randint(1, 60)))
    code, out, took = ask(text)
    return code, out.split("\n")[-2] if "\n" in out else out

if __name__ == "__main__":
    t = time.time(); rows = []; report = {"seed": SEED}
    with multiprocessing.Pool(WORKERS) as pool:
        rows = pool.map(game, [(k, n) for k in ("random", "careful") for n in range(GAMES)], chunksize=20)
        said = pool.map(junk, range(JUNK), chunksize=50)
    for k in ("random", "careful"):
        mine = [r for r in rows if r[0] == k]
        report[k] = {"games": len(mine), "different": len({r[5] for r in mine}), **{w: sum(r[1] == w for r in mine) for w in ("machine", "human", "draw")},
                     "human_moves_min": min(r[2] for r in mine), "human_moves_max": max(r[2] for r in mine), "human_moves_mean": round(sum(r[2] for r in mine) / len(mine), 2)}
    counts = {}
    for code, last in said: counts[f"{code} {last}"] = counts.get(f"{code} {last}", 0) + 1
    report["junk"] = counts; report["runs"] = sum(r[4] for r in rows) + JUNK
    report["slowest_ms"] = round(1000 * max(r[3] for r in rows), 1); report["seconds"] = round(time.time() - t, 1)
    print(json.dumps(report, indent=1))
