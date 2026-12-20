export const MAZE_SIZE = 19;
export const MAZE_TIME_LIMIT_SECONDS = 30;
export const MAZE_MAX_PATH_STEPS = 96;
const MAX_GENERATION_ATTEMPTS = 20;

export function normalizeMazeSize(size = MAZE_SIZE) {
    return Number.isInteger(size) && size >= 5 && size % 2 === 1 ? size : MAZE_SIZE;
}

function shuffleDirections(directions, random) {
    const shuffled = [...directions];
    for (let index = shuffled.length - 1; index > 0; index -= 1) {
        const randomIndex = Math.floor(random() * (index + 1));
        [shuffled[index], shuffled[randomIndex]] = [shuffled[randomIndex], shuffled[index]];
    }
    return shuffled;
}

export function generateMaze(size = MAZE_SIZE, random = Math.random) {
    const safeSize = normalizeMazeSize(size);
    const grid = Array.from({ length: safeSize }, () => (
        Array(safeSize).fill(1)
    ));
    const directions = [
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2],
    ];

    function visit(row, column) {
        grid[row][column] = 0;

        shuffleDirections(directions, random).forEach(([rowOffset, columnOffset]) => {
            const nextRow = row + rowOffset;
            const nextColumn = column + columnOffset;
            if (
                nextRow > 0
                && nextRow < safeSize - 1
                && nextColumn > 0
                && nextColumn < safeSize - 1
                && grid[nextRow][nextColumn] === 1
            ) {
                grid[row + rowOffset / 2][column + columnOffset / 2] = 0;
                visit(nextRow, nextColumn);
            }
        });
    }

    visit(1, 1);
    grid[safeSize - 2][safeSize - 2] = 0;
    return grid;
}

export function findShortestPathLength(grid, start, exit) {
    if (grid?.[start.row]?.[start.column] === undefined || grid?.[exit.row]?.[exit.column] === undefined) {
        return -1;
    }
    if (grid[start.row][start.column] !== 0 || grid[exit.row][exit.column] !== 0) {
        return -1;
    }

    const distances = Array.from({ length: grid.length }, () => (
        Array(grid[0].length).fill(-1)
    ));
    const queue = [{ row: start.row, column: start.column }];
    distances[start.row][start.column] = 0;

    for (let index = 0; index < queue.length; index += 1) {
        const current = queue[index];
        if (current.row === exit.row && current.column === exit.column) {
            return distances[current.row][current.column];
        }

        [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
        ].forEach(([rowOffset, columnOffset]) => {
            const row = current.row + rowOffset;
            const column = current.column + columnOffset;
            if (
                row >= 0
                && row < grid.length
                && column >= 0
                && column < grid[0].length
                && grid[row][column] === 0
                && distances[row][column] === -1
            ) {
                distances[row][column] = distances[current.row][current.column] + 1;
                queue.push({ row, column });
            }
        });
    }

    return -1;
}

function computeDistancesFromExit(grid, exit) {
    const distances = Array.from({ length: grid.length }, () => (
        Array(grid[0].length).fill(-1)
    ));
    if (grid[exit.row]?.[exit.column] !== 0) {
        return distances;
    }

    const queue = [{ row: exit.row, column: exit.column }];
    distances[exit.row][exit.column] = 0;

    for (let index = 0; index < queue.length; index += 1) {
        const current = queue[index];
        [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
        ].forEach(([rowOffset, columnOffset]) => {
            const row = current.row + rowOffset;
            const column = current.column + columnOffset;
            if (
                row >= 0
                && row < grid.length
                && column >= 0
                && column < grid[0].length
                && grid[row][column] === 0
                && distances[row][column] === -1
            ) {
                distances[row][column] = distances[current.row][current.column] + 1;
                queue.push({ row, column });
            }
        });
    }

    return distances;
}

export function createMazeGame(size = MAZE_SIZE, random = Math.random) {
    const safeSize = normalizeMazeSize(size);
    const start = { row: 1, column: 1 };
    const exit = { row: safeSize - 2, column: safeSize - 2 };

    let grid = generateMaze(safeSize, random);
    let shortestPathSteps = findShortestPathLength(grid, start, exit);

    for (
        let attempt = 1;
        attempt < MAX_GENERATION_ATTEMPTS
        && (shortestPathSteps < 0 || shortestPathSteps > MAZE_MAX_PATH_STEPS);
        attempt += 1
    ) {
        const candidate = generateMaze(safeSize, random);
        const candidateSteps = findShortestPathLength(candidate, start, exit);
        if (candidateSteps >= 0 && (shortestPathSteps < 0 || candidateSteps < shortestPathSteps)) {
            grid = candidate;
            shortestPathSteps = candidateSteps;
        }
        if (shortestPathSteps >= 0 && shortestPathSteps <= MAZE_MAX_PATH_STEPS) {
            break;
        }
    }

    const distances = computeDistancesFromExit(grid, exit);

    return {
        size: safeSize,
        grid,
        player: { row: start.row, column: start.column },
        exit,
        finished: false,
        won: false,
        shortestPathSteps,
        remainingSteps: distances[start.row][start.column],
        distances,
        trail: [{ row: start.row, column: start.column }],
    };
}

export function moveMazePlayer(game, rowOffset, columnOffset) {
    if (game.finished) {
        return false;
    }

    const nextRow = game.player.row + rowOffset;
    const nextColumn = game.player.column + columnOffset;
    if (
        nextRow < 0
        || nextRow >= game.size
        || nextColumn < 0
        || nextColumn >= game.size
        || game.grid[nextRow][nextColumn] === 1
    ) {
        return false;
    }

    game.player.row = nextRow;
    game.player.column = nextColumn;
    game.trail?.push({ row: nextRow, column: nextColumn });
    if (game.distances?.[nextRow]?.[nextColumn] !== undefined) {
        game.remainingSteps = game.distances[nextRow][nextColumn];
    }
    const won = nextRow === game.exit.row && nextColumn === game.exit.column;
    if (won) {
        game.finished = true;
        game.won = true;
        game.remainingSteps = 0;
    }
    return true;
}
