/* ==========================================
   0/1 Knapsack Visualizer - Core Logic
   ========================================== */

// Colors for items
const ITEM_COLORS = [
    '#f43f5e', // Rose
    '#3b82f6', // Blue
    '#10b981', // Emerald
    '#eab308', // Yellow
    '#a855f7', // Purple
    '#f97316', // Orange
    '#06b6d4', // Cyan
    '#ec4899', // Pink
];

// Presets
const PRESETS = {
    classic: {
        capacity: 10,
        items: [
            { name: "Laptop", weight: 3, value: 40 },
            { name: "Camera", weight: 2, value: 20 },
            { name: "Headphones", weight: 1, value: 15 },
            { name: "Phone", weight: 2, value: 30 },
            { name: "Tablet", weight: 4, value: 35 }
        ]
    },
    dense: {
        capacity: 8,
        items: [
            { name: "Ring", weight: 1, value: 10 },
            { name: "Watch", weight: 1, value: 15 },
            { name: "Necklace", weight: 2, value: 25 },
            { name: "Perfume", weight: 2, value: 20 },
            { name: "Coin", weight: 1, value: 8 }
        ]
    },
    heavy: {
        capacity: 12,
        items: [
            { name: "Gold Bar", weight: 6, value: 60 },
            { name: "Silver Bar", weight: 5, value: 42 },
            { name: "Statue", weight: 7, value: 50 },
            { name: "Crown", weight: 4, value: 45 }
        ]
    }
};

// Application State
let state = {
    items: [],
    capacity: 10,
    steps: [],
    currentStepIndex: -1,
    isPlaying: false,
    speed: 800, // ms
    playInterval: null
};

// DOM Elements
const capacitySlider = document.getElementById('capacity-slider');
const capacityValue = document.getElementById('capacity-value');
const itemsList = document.getElementById('items-list');
const addItemBtn = document.getElementById('add-item-btn');
const itemForm = document.getElementById('item-form');
const itemFormName = document.getElementById('item-name');
const itemFormWeight = document.getElementById('item-weight');
const itemFormValue = document.getElementById('item-value');
const formCancel = document.getElementById('form-cancel');
const presetBtns = document.querySelectorAll('.preset-btn');

const btnRestart = document.getElementById('btn-restart');
const btnPrev = document.getElementById('btn-prev');
const btnPlayPause = document.getElementById('btn-play-pause');
const btnNext = document.getElementById('btn-next');
const btnFinish = document.getElementById('btn-finish');
const speedSlider = document.getElementById('speed-slider');

const formulaDisplay = document.getElementById('formula-display');
const dpTableContainer = document.getElementById('dp-table-container');

const statValue = document.getElementById('stat-value');
const statWeight = document.getElementById('stat-weight');
const bagFill = document.getElementById('bag-fill');
const bagContent = document.getElementById('bag-content');
const consoleOutput = document.getElementById('console-output');

// Initial setup
document.addEventListener('DOMContentLoaded', () => {
    loadPreset('classic');
    setupEventListeners();
});

// Event Listeners setup
function setupEventListeners() {
    // Capacity slider
    capacitySlider.addEventListener('input', (e) => {
        state.capacity = parseInt(e.target.value);
        capacityValue.textContent = state.capacity;
        resetSolver();
    });

    // Preset buttons
    presetBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            presetBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadPreset(btn.dataset.preset);
        });
    });

    // Add Item form toggle
    addItemBtn.addEventListener('click', () => {
        itemForm.classList.remove('hidden');
        itemFormName.value = `Item ${String.fromCharCode(65 + state.items.length)}`;
        itemFormName.focus();
    });

    formCancel.addEventListener('click', () => {
        itemForm.classList.add('hidden');
    });

    itemForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = itemFormName.value.trim();
        const weight = parseInt(itemFormWeight.value);
        const value = parseInt(itemFormValue.value);

        if (name && weight > 0 && value > 0) {
            addItem(name, weight, value);
            itemForm.classList.add('hidden');
        }
    });

    // Player controls
    btnRestart.addEventListener('click', () => {
        pause();
        goToStep(-1);
    });

    btnPrev.addEventListener('click', () => {
        pause();
        stepBackward();
    });

    btnPlayPause.addEventListener('click', () => {
        if (state.isPlaying) {
            pause();
        } else {
            play();
        }
    });

    btnNext.addEventListener('click', () => {
        pause();
        stepForward();
    });

    btnFinish.addEventListener('click', () => {
        pause();
        goToStep(state.steps.length - 1);
    });

    // Speed slider
    speedSlider.addEventListener('input', (e) => {
        state.speed = 2100 - parseInt(e.target.value); // Invert speed so higher slider value = faster
        if (state.isPlaying) {
            pause();
            play();
        }
    });
}

// Preset Loader
function loadPreset(presetName) {
    pause();
    const preset = PRESETS[presetName];
    state.capacity = preset.capacity;
    capacitySlider.value = state.capacity;
    capacityValue.textContent = state.capacity;

    state.items = preset.items.map((item, idx) => ({
        id: idx,
        name: item.name,
        weight: item.weight,
        value: item.value,
        color: ITEM_COLORS[idx % ITEM_COLORS.length]
    }));

    renderItemsList();
    resetSolver();
}

// Add Item
function addItem(name, weight, value) {
    pause();
    const id = Date.now();
    state.items.push({
        id,
        name,
        weight,
        value,
        color: ITEM_COLORS[state.items.length % ITEM_COLORS.length]
    });
    renderItemsList();
    resetSolver();
}

// Delete Item
function deleteItem(id) {
    pause();
    state.items = state.items.filter(item => item.id !== id);
    // Recolor items for color consistency
    state.items.forEach((item, idx) => {
        item.color = ITEM_COLORS[idx % ITEM_COLORS.length];
    });
    renderItemsList();
    resetSolver();
}

// Render Items list in Control Panel
function renderItemsList() {
    itemsList.innerHTML = '';
    state.items.forEach(item => {
        const row = document.createElement('div');
        row.className = 'item-row';
        row.innerHTML = `
            <div class="item-badge">
                <span class="item-color-dot" style="background-color: ${item.color}"></span>
                <span>${item.name}</span>
            </div>
            <div class="weight-val">${item.weight} kg</div>
            <div class="value-val">$${item.value}</div>
            <div class="text-right">
                <button class="btn-delete" onclick="deleteItem(${item.id})" title="Delete Item">
                    <i class="fa-solid fa-trash-can"></i>
                </button>
            </div>
        `;
        itemsList.appendChild(row);
    });
}

// Core Knapsack solver & Step generator
function resetSolver() {
    pause();
    state.steps = [];
    state.currentStepIndex = -1;
    generateSteps();
    goToStep(-1);
}

function generateSteps() {
    const N = state.items.length;
    const W = state.capacity;

    // Initialize DP table
    // dp[i][w] holds the max value with first i items and capacity w
    const dp = Array(N + 1).fill(null).map(() => Array(W + 1).fill(0));

    // Base state step
    state.steps.push({
        type: 'init',
        dp: copyTable(dp),
        formula: 'DP[i][w] = 0',
        log: 'Initialization: DP table set up with 0s for base cases.',
        cell: null,
        highlights: {}
    });

    // Populate dynamic programming table
    for (let i = 1; i <= N; i++) {
        const item = state.items[i - 1];
        const wi = item.weight;
        const vi = item.value;

        // Visual log starting item row
        state.steps.push({
            type: 'row-init',
            dp: copyTable(dp),
            formula: `Evaluating Item: ${item.name} (w=${wi}, v=$${vi})`,
            log: `Now evaluating values for item: ${item.name} (weight: ${wi}kg, value: $${vi}).`,
            cell: { i, w: 0 },
            highlights: {}
        });

        for (let w = 0; w <= W; w++) {
            let formula = '';
            let logMsg = '';
            let highlights = {};

            if (wi > w) {
                // Cannot fit the item, carry forward previous row's value
                dp[i][w] = dp[i - 1][w];
                formula = `DP[${i}][${w}] = DP[${i-1}][${w}] = ${dp[i][w]}`;
                logMsg = `Capacity ${w}kg is too small for ${item.name} (${wi}kg). Carry forward value ($${dp[i-1][w]}) from cell above.`;
                
                highlights = {
                    calc: { i, w },
                    above: { i: i - 1, w }
                };
            } else {
                // Can fit item. Decide between including it or excluding it.
                const valExclude = dp[i - 1][w];
                const valInclude = dp[i - 1][w - wi] + vi;
                const isIncluded = valInclude > valExclude;
                dp[i][w] = Math.max(valExclude, valInclude);

                formula = `DP[${i}][${w}] = max(DP[${i-1}][${w}], DP[${i-1}][${w}-${wi}] + ${vi}) = max(${valExclude}, ${dp[i-1][w-wi]} + ${vi}) = ${dp[i][w]}`;
                
                if (isIncluded) {
                    logMsg = `For capacity ${w}kg: Including ${item.name} ($${vi} + $${dp[i-1][w-wi]}) is better than excluding it ($${valExclude}). Setting value to $${dp[i][w]}.`;
                } else {
                    logMsg = `For capacity ${w}kg: Including ${item.name} ($${vi} + $${dp[i-1][w-wi]}) is not better than excluding it ($${valExclude}). Keeping value at $${dp[i][w]}.`;
                }

                highlights = {
                    calc: { i, w },
                    above: { i: i - 1, w },
                    diag: { i: i - 1, w: w - wi }
                };
            }

            state.steps.push({
                type: 'calc',
                dp: copyTable(dp),
                formula: formula,
                log: logMsg,
                cell: { i, w },
                highlights: highlights
            });
        }
    }

    // Traceback to find selected items
    let currW = W;
    let selectedIds = [];
    let pathCells = [];

    state.steps.push({
        type: 'traceback-start',
        dp: copyTable(dp),
        formula: 'Traceback: Backtracking optimal choices from bottom-right',
        log: `Solve phase complete. Max value achieved is $${dp[N][W]}. Starting traceback from cell DP[${N}][${W}] to identify selected items.`,
        cell: { i: N, w: W },
        highlights: { calc: { i: N, w: W } },
        selectedIds: [...selectedIds],
        path: [...pathCells]
    });

    for (let i = N; i > 0; i--) {
        const item = state.items[i - 1];
        const nextCell = { i, w: currW };
        pathCells.push(nextCell);

        const valCurrent = dp[i][currW];
        const valAbove = dp[i - 1][currW];

        let isSelected = valCurrent !== valAbove;
        
        let highlights = {
            calc: { i, w: currW },
            above: { i: i - 1, w: currW }
        };

        let logMsg = '';
        if (isSelected) {
            selectedIds.push(item.id);
            logMsg = `DP[${i}][${currW}] ($${valCurrent}) ≠ DP[${i-1}][${currW}] ($${valAbove}). This means item "${item.name}" was included. Moving to DP[${i-1}][${currW - item.weight}].`;
            
            state.steps.push({
                type: 'backtrack',
                dp: copyTable(dp),
                formula: `Traceback: Selected ${item.name}`,
                log: logMsg,
                cell: { i, w: currW },
                highlights: highlights,
                selectedIds: [...selectedIds],
                path: [...pathCells]
            });
            currW -= item.weight;
        } else {
            logMsg = `DP[${i}][${currW}] ($${valCurrent}) = DP[${i-1}][${currW}] ($${valAbove}). This means item "${item.name}" was NOT included. Moving to DP[${i-1}][${currW}].`;
            
            state.steps.push({
                type: 'backtrack',
                dp: copyTable(dp),
                formula: `Traceback: Skipped ${item.name}`,
                log: logMsg,
                cell: { i, w: currW },
                highlights: highlights,
                selectedIds: [...selectedIds],
                path: [...pathCells]
            });
        }
    }

    // Final state step
    pathCells.push({ i: 0, w: currW });
    state.steps.push({
        type: 'done',
        dp: copyTable(dp),
        formula: `Finished: Optimal Value = $${dp[N][W]}`,
        log: `Traceback complete! Optimal subset selected: ${state.items.filter(item => selectedIds.includes(item.id)).map(item => item.name).join(', ') || 'None'}. Total Value: $${dp[N][W]}, Total Weight: ${W - currW}kg.`,
        cell: null,
        highlights: {},
        selectedIds: [...selectedIds],
        path: [...pathCells]
    });
}

function copyTable(arr) {
    return arr.map(row => [...row]);
}

// Stepper navigation
function goToStep(index) {
    if (index < -1) index = -1;
    if (index >= state.steps.length) index = state.steps.length - 1;

    state.currentStepIndex = index;
    updateUI();
}

function stepForward() {
    if (state.currentStepIndex < state.steps.length - 1) {
        goToStep(state.currentStepIndex + 1);
        return true;
    }
    return false;
}

function stepBackward() {
    if (state.currentStepIndex > -1) {
        goToStep(state.currentStepIndex - 1);
        return true;
    }
    return false;
}

// Play/Pause engine
function play() {
    if (state.currentStepIndex >= state.steps.length - 1) {
        goToStep(-1);
    }
    state.isPlaying = true;
    btnPlayPause.innerHTML = '<i class="fa-solid fa-pause"></i>';
    btnPlayPause.classList.add('playing');
    
    state.playInterval = setInterval(() => {
        const canStep = stepForward();
        if (!canStep) {
            pause();
        }
    }, state.speed);
}

function pause() {
    state.isPlaying = false;
    btnPlayPause.innerHTML = '<i class="fa-solid fa-play"></i>';
    btnPlayPause.classList.remove('playing');
    if (state.playInterval) {
        clearInterval(state.playInterval);
        state.playInterval = null;
    }
}

// UI Updating logic
function updateUI() {
    const isBaseState = state.currentStepIndex === -1;
    const currentStep = isBaseState ? state.steps[0] : state.steps[state.currentStepIndex];

    // 1. Update Formulas & Header text
    formulaDisplay.textContent = currentStep.formula;

    // 2. Render DP Table
    renderDPTable(currentStep);

    // 3. Update Console Log
    renderConsoleLog();

    // 4. Update Stats and Bag fill
    let activeSelection = [];
    if (currentStep.selectedIds) {
        activeSelection = state.items.filter(item => currentStep.selectedIds.includes(item.id));
    }

    const totalVal = activeSelection.reduce((sum, item) => sum + item.value, 0);
    const totalWt = activeSelection.reduce((sum, item) => sum + item.weight, 0);

    statValue.textContent = `$${totalVal}`;
    statWeight.textContent = `${totalWt} / ${state.capacity} kg`;

    // Dynamic filling wave logic
    const fillPercent = Math.min((totalWt / state.capacity) * 100, 100);
    bagFill.style.height = `${fillPercent}%`;

    // Render items inside the visual bag
    bagContent.innerHTML = '';
    if (activeSelection.length === 0) {
        bagContent.innerHTML = '<div class="empty-bag-text">Knapsack is Empty</div>';
    } else {
        activeSelection.forEach(item => {
            const itemTag = document.createElement('div');
            itemTag.className = 'bag-item-tag';
            itemTag.style.backgroundColor = item.color;
            itemTag.innerHTML = `
                <i class="fa-solid fa-gift"></i>
                <span>${item.name} (${item.weight}kg)</span>
            `;
            bagContent.appendChild(itemTag);
        });
    }

    // Disable buttons dynamically based on bounds
    btnPrev.disabled = state.currentStepIndex <= -1;
    btnRestart.disabled = state.currentStepIndex <= -1;
    btnNext.disabled = state.currentStepIndex >= state.steps.length - 1;
    btnFinish.disabled = state.currentStepIndex >= state.steps.length - 1;
}

// Custom function to create and render DP table with animations
function renderDPTable(currentStep) {
    dpTableContainer.innerHTML = '';

    const table = document.createElement('table');
    table.className = 'dp-table';

    // Create table header (Capacity columns)
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    
    // Column header for Item labels
    const emptyTh = document.createElement('th');
    emptyTh.className = 'row-header';
    emptyTh.innerHTML = 'Item (i) \\ Cap (w)';
    headerRow.appendChild(emptyTh);

    for (let w = 0; w <= state.capacity; w++) {
        const th = document.createElement('th');
        th.className = 'col-header';
        th.textContent = `${w}`;
        headerRow.appendChild(th);
    }
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Create table body
    const tbody = document.createElement('tbody');
    
    // Row 0: "0 (Base)" row
    const row0 = document.createElement('tr');
    const th0 = document.createElement('th');
    th0.className = 'row-header';
    th0.innerHTML = '<span class="value-highlight">0</span> (Base Case)';
    row0.appendChild(th0);

    for (let w = 0; w <= state.capacity; w++) {
        const td = document.createElement('td');
        td.textContent = '0';
        td.className = 'cell-calculated';
        row0.appendChild(td);
    }
    tbody.appendChild(row0);

    // Item rows
    state.items.forEach((item, idx) => {
        const itemIdx = idx + 1;
        const row = document.createElement('tr');

        const th = document.createElement('th');
        th.className = 'row-header';
        th.innerHTML = `<span class="value-highlight">${itemIdx}</span> ${item.name} (${item.weight}kg, $${item.value})`;
        row.appendChild(th);

        for (let w = 0; w <= state.capacity; w++) {
            const td = document.createElement('td');
            
            // Render table cell contents based on step context
            let shouldShow = false;
            
            if (state.currentStepIndex === -1) {
                // Base state, hide all but Base row
                shouldShow = false;
            } else {
                // Identify solver limits for rendering (hide elements not computed yet)
                const step = state.steps[state.currentStepIndex];
                if (step.type === 'init') {
                    shouldShow = false;
                } else if (step.type === 'row-init') {
                    shouldShow = itemIdx < step.cell.i;
                } else if (step.type === 'calc') {
                    shouldShow = (itemIdx < step.cell.i) || (itemIdx === step.cell.i && w <= step.cell.w);
                } else {
                    // Traceback/Done modes show full table
                    shouldShow = true;
                }
            }

            if (shouldShow) {
                td.textContent = currentStep.dp[itemIdx][w];
                td.className = 'cell-calculated';
            } else {
                td.textContent = '';
            }

            // Cell highlighting logic based on current step context
            if (currentStep.highlights) {
                const h = currentStep.highlights;
                if (h.calc && h.calc.i === itemIdx && h.calc.w === w) {
                    td.className = 'cell-calc';
                    td.textContent = currentStep.dp[itemIdx][w]; // Make sure value is visible
                } else if (h.above && h.above.i === itemIdx && h.above.w === w) {
                    td.className = 'cell-above';
                } else if (h.diag && h.diag.i === itemIdx && h.diag.w === w) {
                    td.className = 'cell-diag';
                }
            }

            // Traceback route highlights
            if (currentStep.path) {
                const inPath = currentStep.path.some(c => c.i === itemIdx && c.w === w);
                if (inPath) {
                    const isStepCell = currentStep.cell && currentStep.cell.i === itemIdx && currentStep.cell.w === w;
                    if (isStepCell && currentStep.type === 'backtrack') {
                        // Check if selected
                        const itemSelected = currentStep.selectedIds && currentStep.selectedIds.includes(state.items[itemIdx - 1].id);
                        td.className = itemSelected ? 'cell-selected' : 'cell-backtrack-path';
                    } else {
                        td.className = 'cell-backtrack-path';
                    }
                }
            }

            row.appendChild(td);
        }
        tbody.appendChild(row);
    });

    table.appendChild(tbody);
    dpTableContainer.appendChild(table);
}

// Display logs in trace window
function renderConsoleLog() {
    consoleOutput.innerHTML = '';
    
    // Add initialized line
    const initLine = document.createElement('div');
    initLine.className = 'console-line system-line';
    initLine.textContent = 'System initialized. Click Play or Step Forward to start solving.';
    consoleOutput.appendChild(initLine);

    if (state.currentStepIndex === -1) return;

    // Render log messages up to the current index
    for (let idx = 0; idx <= state.currentStepIndex; idx++) {
        const step = state.steps[idx];
        const line = document.createElement('div');
        
        let typeClass = 'system-line';
        if (step.type === 'calc') {
            typeClass = 'calc-line';
        } else if (step.type === 'backtrack') {
            typeClass = 'add-line';
        } else if (step.type === 'done') {
            typeClass = 'success-line';
        } else if (step.type === 'traceback-start') {
            typeClass = 'success-line';
        }

        line.className = `console-line ${typeClass}`;
        line.textContent = `> ${step.log}`;
        consoleOutput.appendChild(line);
    }

    // Auto-scroll to the bottom
    consoleOutput.scrollTop = consoleOutput.scrollHeight;
}
