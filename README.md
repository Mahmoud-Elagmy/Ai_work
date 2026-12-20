# 8 Puzzle AI: Search Algorithms Visualizer

An interactive web app that solves the 8-puzzle with classic AI search algorithms and lets you compare them side by side. Enter any initial and goal board, pick an algorithm, and watch the solution step by step.

**Live demo:** https://ai-work-dcnn.onrender.com/

## Features

- Five search algorithms implemented from scratch in Python:
  - **BFS** (Breadth-First Search): uninformed, optimal
  - **DLS** (Depth-Limited Search): uninformed, with a user-defined depth limit
  - **Greedy Best-First Search**: informed, uses Manhattan distance, not optimal
  - **A\***: informed, `f(n) = g(n) + h(n)`, optimal
  - **IDA\*** (Iterative Deepening A\*): informed, memory-bounded, optimal
- Step-by-step solution playback with the move name at each step
- Comparison table: moves, nodes expanded, execution time and optimality for every algorithm
- Live input validation with progress indicators for both boards
- Solvability check using inversion parity, so unreachable boards are rejected before any search runs
- Boards remembered between visits (browser localStorage)
- Responsive dark UI for desktop and mobile

## Tech stack

- **Backend:** Python 3, Flask
- **Frontend:** HTML, CSS, vanilla JavaScript, Font Awesome icons
- **Deployment:** Render

## Project structure

```
.
├── Ai.py                  # Flask app and all search algorithms
├── requirements.txt       # Python dependencies
├── templates/
│   └── index.html         # Page template (Jinja2)
└── static/
    ├── master.css         # Styles and design tokens (:root palette)
    ├── main.js            # Input handling, API calls, step player, table
    └── hero-boards-removebg-preview.webp   # Landing image
```

## Run locally

```bash
# 1. Clone the repository
git clone <your-repo-url>
cd <your-repo-folder>

# 2. (Optional) create a virtual environment
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# 3. Install dependencies
pip install -r requirements.txt

# 4. Start the server
python Ai.py
```

Then open http://localhost:8000.

`requirements.txt` should contain at least:

```
Flask
gunicorn
```

## How to use

1. Type the **initial state** and the **goal state**. Use `0` for the empty tile. Both boards must contain the same tiles, each exactly once.
2. Choose an algorithm (and a depth limit if you pick DLS).
3. Click **Solve**.
4. Step through the solution with the arrows and compare the algorithms in the table.

## API

### `POST /solve`

Request body (JSON):

| Field | Type | Description |
|---|---|---|
| `intial` | array of 9 | Initial board, row by row (`0` = empty). The key keeps the original spelling. |
| `goal` | array of 9 | Goal board, row by row |
| `choice` | string | `"BFS"`, `"DLS"`, `"A*"`, `"Greedy"` or `"IDA*"` |
| `limit` | integer | Depth limit used by DLS |

Successful response:

```json
{
  "status": "success",
  "path": [["2","8","3","1","6","4","7","0","5"], "..."],
  "dirs": ["Up", "Up", "Left", "..."],
  "op": 5,
  "steps": { "BFS": 6, "DLS": 6, "A*": 6, "Greedy": 8, "IDA*": 6 },
  "execution_time": { "BFS": 3.1, "DLS": 1.4, "A*": 0.6, "Greedy": 0.3, "IDA*": 1.1 }
}
```

Failure response:

```json
{ "status": "fail", "message": "NO SOL" }
```

## Algorithms at a glance

| Algorithm | Strategy | Complete | Optimal | Time | Space |
|---|---|---|---|---|---|
| BFS | Uninformed | Yes | Yes | O(b^d) | O(b^d) |
| DLS | Uninformed | Only if L >= d | No | O(b^L) | O(b·L) |
| Greedy | Informed, h(n) | No | No | O(b^m) | O(b^m) |
| A\* | Informed, g(n) + h(n) | Yes | Yes | O(b^d), pruned by h | O(b^d) |
| IDA\* | Memory-bounded, f-limit | Yes | Yes | O(b^d), with re-expansions | O(b·d) |

`b` = branching factor, `d` = optimal solution depth, `L` = depth limit, `m` = maximum depth.

The heuristic is the **Manhattan distance** of every tile (excluding the empty one) from its goal position.

## Sample results

Initial `8 3 1 / 4 7 6 / 0 5 2` to goal `1 2 3 / 4 5 6 / 7 8 0`:

| Algorithm | Moves | Nodes expanded | Time | Optimal |
|---|---|---|---|---|
| BFS | 25 | 130,330 | 4203.5 ms | Yes |
| DLS | 25 | 821,101 | 10902.5 ms | No |
| A\* | 25 | 1,466 | 12.6 ms | Yes |
| Greedy | 75 | 420 | 38.1 ms | No |
| IDA\* | 25 | 2,566 | 98.6 ms | Yes |

A heuristic cuts expanded nodes from 130,330 (BFS) to 1,466 (A\*) while staying optimal. Greedy is fast but ignores the path cost, so it returns a longer path.

## Deploy on Render

1. Push the project to GitHub.
2. Create a new **Web Service** on Render and connect the repository.
3. Build command: `pip install -r requirements.txt`
4. Start command: `gunicorn Ai:app`
5. Free instances sleep when idle, so the first request after a pause can take a while.

For production, do not run with `debug=True`.

## Known limitations

- Very deep boards can take a long time in pure Python, especially for BFS and DLS with a high depth limit.
- The depth limit input is capped at 25.
- Tiles are numbers from 0 to 99, but a standard 8-puzzle uses 0 to 8.

## Possible improvements

- Animated search tree for each algorithm ("How it works" section)
- Random and preset boards
- Server-side time limits for long searches

## Author

[Your name], [Course name / University]
