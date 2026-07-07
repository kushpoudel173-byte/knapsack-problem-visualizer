# 0/1 Knapsack Problem Visualizer

An interactive, high-fidelity web application to visualize the **0/1 Knapsack Problem** using Dynamic Programming. Step through the algorithm cell-by-cell, observe how decisions are calculated in real-time, trace the traceback selection path, and watch the knapsack fill dynamically.

## 🚀 Live Demo & Key Features

- **Step-by-Step Visualization**: Stepping playback engine with Play, Pause, Step-forward, Step-backward, and Speed adjustment controls.
- **Interactive DP Table**: Cells are computed one-by-one with formulas highlighting exactly where dependency values are pulled from (the cell directly above for excluding, and the diagonally-shifted cell for including).
- **Interactive Item Editor**: Create custom items with dynamic names, weights, and values, or instantly load optimized configurations using presets (Classic, Dense, Heavy).
- **Dynamic Knapsack Physics**: Visual suitcase that updates with a progress fluid wave representing filled capacity and shows custom tags for packed items.
- **Traceback Animation**: After solving, traces the path from the bottom-right cell back to the origin, highlighting items selected versus items discarded.
- **Educational Guide**: An integrated theory panel explaining the mathematical recurrence and backtracking rules.

---

## 📖 The Mathematics of 0/1 Knapsack

Given a list of items $i \in \{1, \dots, n\}$, each with weight $w_i$ and value $v_i$, and a maximum knapsack capacity $W$:

We want to find binary values $x_i \in \{0, 1\}$ (where $1$ means selected, $0$ means skipped) to:

$$\text{Maximize } \sum_{i=1}^{n} v_i x_i \quad \text{subject to} \quad \sum_{i=1}^{n} w_i x_i \le W$$

### The Recurrence Relation

Dynamic Programming solves this by building a table `DP[i][w]` representing the maximum value achievable using a subset of the first $i$ items with a maximum weight capacity of $w$:

1. **Base Case**:
   $$DP[0][w] = 0 \quad \text{for all } w \in [0, W]$$
   $$DP[i][0] = 0 \quad \text{for all } i \in [0, n]$$

2. **Recursive Transition**:
   - If the current item's weight exceeds the current capacity ($w_i > w$):
     $$DP[i][w] = DP[i-1][w]$$
   - Otherwise, take the maximum of *excluding* the item ($DP[i-1][w]$) or *including* the item ($DP[i-1][w - w_i] + v_i$):
     $$DP[i][w] = \max\left(DP[i-1][w], \, DP[i-1][w - w_i] + v_i\right)$$

---

## 🛠️ Tech Stack & Design

- **Core**: Vanilla HTML5 / JavaScript (ES6+)
- **Styling**: Vanilla CSS3
- **Design Language**: Glassmorphic dark UI with vibrant neon accent highlights (Purple, Blue, Emerald).
- **Typography**: `Outfit` and `JetBrains Mono` from Google Fonts.
- **Icons**: FontAwesome.

---

## ⚙️ How to Run

No build step or dependencies required. Simply double-click `index.html` to open the app directly in any modern browser, or run a local HTTP server in this directory:

### Python 3
```bash
python -m http.server 8000
```
Then open `http://localhost:8000` in your web browser.

### Node / npm
```bash
npm install -g serve
serve .
```
Then open `http://localhost:3000`.
