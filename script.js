const GRID_SIZE = 12;
let grid = [];
let cocoa = { row: 4, col: 4 };
let gameOver = false;
let isCocoaMoving = false;
let steps = 0;

function initGame() {
    gameOver = false;
    isCocoaMoving = false;
    steps = 0;
    // 确保贝可可初始位置不在边缘（至少离边缘1格）
    const centerRow = Math.floor(GRID_SIZE / 2);
    const centerCol = Math.floor(GRID_SIZE / 2);
    cocoa = { 
        row: Math.max(1, Math.min(GRID_SIZE - 2, centerRow)), 
        col: Math.max(1, Math.min(GRID_SIZE - 2, centerCol)) 
    };
    grid = [];
    const gameBoard = document.getElementById("gameBoard");
    gameBoard.innerHTML = "";

    for (let r = 0; r < GRID_SIZE; r++) {
        grid[r] = [];
        for (let c = 0; c < GRID_SIZE; c++) {
            grid[r][c] = 0;

            const cell = document.createElement("div");
            cell.classList.add("cell");
            cell.dataset.row = r;
            cell.dataset.col = c;
            cell.onclick = handleClick;

            gameBoard.appendChild(cell);
        }
    }

    // 初始随机障碍
    for (let i = 0; i < 10; i++) {
        let r = Math.floor(Math.random() * GRID_SIZE);
        let c = Math.floor(Math.random() * GRID_SIZE);
        if ((r !== cocoa.row || c !== cocoa.col) && grid[r][c] === 0) {
            grid[r][c] = 1;
        }
    }

    updateStepCount();
    hideResult();
    render();
}

function handleClick(e) {
    if (gameOver || isCocoaMoving) return;

    const row = parseInt(e.target.dataset.row);
    const col = parseInt(e.target.dataset.col);

    if (grid[row][col] === 0 && !(row === cocoa.row && col === cocoa.col)) {
        grid[row][col] = 1;
        steps++;
        updateStepCount();
        render();

        isCocoaMoving = true;
        setTimeout(() => {
            moveCocoa();
            isCocoaMoving = false;
        }, 150);
    }
}

function getNeighbors(row, col) {
    return [
        [row - 1, col],
        [row + 1, col],
        [row, col - 1],
        [row, col + 1],
        [row - 1, col - 1],
        [row - 1, col + 1],
        [row + 1, col - 1],
        [row + 1, col + 1],
    ];
}

// BFS 找最短逃生路径
function findShortestPathToEdge(start) {
    let queue = [[start]];
    let visited = new Set();
    visited.add(start.row + "," + start.col);

    while (queue.length > 0) {
        let path = queue.shift();
        let current = path[path.length - 1];

        // 到达边缘
        if (
            current.row === 0 ||
            current.row === GRID_SIZE - 1 ||
            current.col === 0 ||
            current.col === GRID_SIZE - 1
        ) {
            return path;
        }

        for (let [nr, nc] of getNeighbors(current.row, current.col)) {
            let key = nr + "," + nc;
            if (
                nr >= 0 && nr < GRID_SIZE &&
                nc >= 0 && nc < GRID_SIZE &&
                grid[nr][nc] === 0 &&
                !visited.has(key)
            ) {
                visited.add(key);
                queue.push([...path, { row: nr, col: nc }]);
            }
        }
    }

    return null;
}

function moveCocoa() {
    if (gameOver) return;

    const path = findShortestPathToEdge(cocoa);

    // 被围住
    if (!path || path.length <= 1) {
        gameOver = true;
        showResult(true);
        return;
    }

    let next;
    
    // 30%概率随机移动（让贝可可"犯傻"），70%概率走最优路径
    if (Math.random() < 0.3) {
        // 随机选择一个可行的方向
        const neighbors = getNeighbors(cocoa.row, cocoa.col);
        const validMoves = [];
        
        for (let [nr, nc] of neighbors) {
            if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE && grid[nr][nc] === 0) {
                validMoves.push({ row: nr, col: nc });
            }
        }
        
        if (validMoves.length > 0) {
            next = validMoves[Math.floor(Math.random() * validMoves.length)];
        } else {
            next = path[1];
        }
    } else {
        // 沿最短路径走一步
        next = path[1];
    }
    
    cocoa = { row: next.row, col: next.col };

    render();

    // 到达边缘
    if (
        cocoa.row === 0 ||
        cocoa.row === GRID_SIZE - 1 ||
        cocoa.col === 0 ||
        cocoa.col === GRID_SIZE - 1
    ) {
        gameOver = true;
        setTimeout(() => {
            showResult(false);
        }, 100);
    }
}

function render() {
    const cells = document.querySelectorAll(".cell");

    cells.forEach(cell => {
        const r = parseInt(cell.dataset.row);
        const c = parseInt(cell.dataset.col);

        cell.classList.remove("blocked", "cocoa");

        if (grid[r][c] === 1) {
            cell.classList.add("blocked");
        }

        if (r === cocoa.row && c === cocoa.col) {
            cell.classList.add("cocoa");
        }
    });
}

function updateStepCount() {
    const stepCount = document.getElementById("stepCount");
    if (stepCount) {
        stepCount.textContent = steps;
    }
}

function showResult(isWin) {
    const result = document.getElementById("result");
    const resultTitle = document.getElementById("resultTitle");
    const resultMessage = document.getElementById("resultMessage");

    if (result && resultTitle && resultMessage) {
        if (isWin) {
            resultTitle.textContent = "🎉 恭喜捕捉到贝可可！";
            resultMessage.textContent = `你用了 ${steps} 步成功围住了可爱的贝可可！`;
            result.className = "result show success";
        } else {
            resultTitle.textContent = "😿 贝可可逃跑了！";
            resultMessage.textContent = "贝可可从边缘逃跑了，再试一次吧！";
            result.className = "result show fail";
        }
    }
}

function hideResult() {
    const result = document.getElementById("result");
    if (result) {
        result.className = "result";
    }
}

// 绑定重启按钮事件
const restartBtn = document.getElementById("restartBtn");
const playAgainBtn = document.getElementById("playAgain");
if (restartBtn) {
    restartBtn.addEventListener("click", initGame);
}
if (playAgainBtn) {
    playAgainBtn.addEventListener("click", initGame);
}

initGame();