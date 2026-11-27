import heapq
import math
import time
from collections import deque

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)


@app.route("/")
def index():
    return render_template("index.html", title="8 Puzzle")


def states(s):
    q = []
    blank = s.index("0")
    possible_moves = []
    if blank % 3 > 0:
        possible_moves.append((-1, "Left"))  # move Left
    if blank % 3 < 2:
        possible_moves.append((1, "Right"))  # move Right
    if blank >= 3:
        possible_moves.append((-3, "Up"))  # move Up
    if blank <= 5:
        possible_moves.append((3, "Down"))  # move Down
    for step, dir in possible_moves:
        nextstep = blank + step
        if nextstep in range(len(s)):
            newstate = list(s)
            newstate[blank], newstate[nextstep] = (
                newstate[nextstep],
                newstate[blank],
            )  # swap steps
            q.append((newstate, dir))
    return q


def heuristic(s, goal):
    total = 0
    for i in range(len(s)):
        if s[i] != goal[i] and s[i] != "0":
            curr_row, curr_col = i // 3, i % 3
            goal_row, goal_col = goal.index(s[i]) // 3, goal.index(s[i]) % 3
            total += abs(curr_row - goal_row) + abs(curr_col - goal_col)
    return total


def IDA_star(curr,goal):
    threshold=heuristic(curr,goal)
    expanded=0
    def DFS(curr,vis,path,dirs,g):
        nonlocal expanded # to access it in the scope of DFS by the one in the outer scope
        f=g+heuristic(curr,goal)
        if f>threshold:
            return f
        if curr==goal:
            return path,dirs
        expanded+=1
        vis.add(tuple(curr))
        next_threshold=math.inf # to minimize it 
        for state,dir in states(curr):
            if tuple(state) not in vis:
                f=DFS(state,vis,path+[state],dirs+[dir],g+1)
                if type(f) == tuple: # if return the answer not just f as it can be the number only
                    return f
                next_threshold=min(next_threshold,f)
        vis.remove(tuple(curr))
        return next_threshold # threshold for the next iteration 
    while True:
        f=DFS(curr,set(),[curr],[],0)
        if type(f) == tuple:
            return f[0],f[1],expanded
        if f==math.inf:
            return None
        threshold=f # update the threshold for the next iteration 



def A_star(curr, goal):
    h = heuristic(curr, goal)
    pq = [(h, curr, [curr], [])]  # store f,node,path,direction
    vis = set()
    expanded=0
    while pq:
        f, node, path, dirs = heapq.heappop(pq)  # to order the node with least f
        if node == goal:
            return path, dirs, expanded
        if tuple(node) in vis:  # if two nodes have same state
            continue
        expanded+=1
        vis.add(tuple(node))
        for state, dir in states(node):
            if tuple(state) not in vis:
                g = len(path)
                h_new = heuristic(state, goal)
                heapq.heappush(pq, (g + h_new, state, path + [state], dirs + [dir]))
    return None


def Greedy(curr, goal):
    h = heuristic(curr, goal)
    pq = [(h, curr, [curr], [])]
    vis = set()
    expanded=0
    while pq:
        h, node, path, dirs = heapq.heappop(pq)
        if node == goal:
            return path, dirs, expanded
        if tuple(node) in vis:
            continue
        expanded+=1
        vis.add(tuple(node))
        for state, dir in states(node):
            if tuple(state) not in vis:
                h_new = heuristic(state, goal)
                heapq.heappush(pq, (h_new, state, path + [state], dirs + [dir]))
    return None


def DLS(curr, goal, vis, limit=10, path=[], dirs=[],cnt=[]):
    if curr == goal:
        return path, dirs, cnt
    if limit <= 0:
        return None
    vis.add(tuple(curr))
    cnt[0]+=1
    for state, dir in states(curr):
        if tuple(state) not in vis:
            res = DLS(state, goal, vis, limit - 1, path + [state], dirs + [dir],cnt)
            if res:
                return res
    vis.remove(tuple(curr))
    return None


def bfs(curr, goal):
    vis = set()
    q = deque([(curr, [curr], [])])  # deque O(1)
    vis.add(tuple(curr))
    expanded=0
    while q:
        node, path, dirs = q.popleft()
        expanded+=1
        if node == goal:
            return path, dirs, expanded
        for state, dir in states(node):
            if tuple(state) not in vis:
                vis.add(tuple(state))
                q.append((state, path + [state], dirs + [dir]))
    return None


@app.route("/solve", methods=["POST"])
def solve():
    data = request.get_json()
    puzzle = [str(x) for x in data["intial"]]
    goal = [str(x) for x in data["goal"]]
    choice = data["choice"]
    limit = int(data["limit"])

    t1 = time.perf_counter()
    res_astar = A_star(puzzle, goal)
    execution_time1 = round((time.perf_counter() - t1) * 1000, 3)

    t2 = time.perf_counter()
    res_greedy = Greedy(puzzle, goal)
    execution_time2 = round((time.perf_counter() - t2) * 1000, 3)

    t3 = time.perf_counter()
    res_dls = DLS(puzzle, goal, set(), limit, [puzzle], [], [0])
    execution_time3 = round((time.perf_counter() - t3) * 1000, 3)

    t4 = time.perf_counter()
    res_bfs = bfs(puzzle, goal)
    execution_time4 = round((time.perf_counter() - t4) * 1000, 3)

    t5=time.perf_counter()
    res_ida=IDA_star(puzzle,goal)
    execution_time5=round((time.perf_counter()-t5)*1000,3)

    ans = {
        "BFS": res_bfs,
        "Greedy": res_greedy,
        "A*": res_astar,
        "DLS": res_dls,
        "IDA*":res_ida
    }

    expanded = {
        "BFS": res_bfs[2] if res_bfs else "-",
        "Greedy": res_greedy[2] if res_greedy else "-",
        "A*": res_astar[2] if res_astar else "-",
        "DLS": res_dls[2] if res_dls else "-",
        "IDA*":res_ida[2] if res_ida else "-",
    }

    if ans[choice] is not None:
        path, dirs,_= ans[choice]
        tree=[]
        for idx in range(len(path)-1):
            child=[]
            for state,dir in states(path[idx]):
                child.append({
                    "state": state,
                    "move":dir,
                    "path": state==path[idx+1],
                    "goal": state==goal,
                    "level":idx
                })
            tree.append(child)
        return jsonify(
            {
                "status": "success",
                "path": path,
                "dirs": dirs,
                "op": len(path) - 1,
                "expanded": expanded,
                "tree": tree,
                "steps": {
                    "BFS": len(res_bfs[0])  if res_bfs else "-",
                    "Greedy": len(res_greedy[0])  if res_greedy else "-",
                    "A*": len(res_astar[0])  if res_astar else "-",
                    "DLS": len(res_dls[0])  if res_dls else "-",
                    "IDA*":len(res_ida[0]) if res_ida else "-",
                },
                "execution_time": {
                    "BFS": execution_time4,
                    "Greedy": execution_time2,
                    "A*": execution_time1,
                    "DLS": execution_time3,
                    "IDA*":execution_time5,
                },
            }
        )
    else:
        return jsonify({"status": "fail", "message": "NO SOL"})


if __name__ == "__main__":
    app.run(debug=True, port=8000)