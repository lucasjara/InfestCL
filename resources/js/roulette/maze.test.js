import assert from 'node:assert/strict';
import test from 'node:test';

import {
    createMazeGame,
    findShortestPathLength,
    generateMaze,
    moveMazePlayer,
    normalizeMazeSize,
    MAZE_MAX_PATH_STEPS,
    MAZE_SIZE,
    MAZE_TIME_LIMIT_SECONDS,
} from './maze.js';

function createSeededRandom(seed) {
    let state = seed >>> 0;
    return () => {
        state = ((1664525 * state) + 1013904223) >>> 0;
        return state / 4294967296;
    };
}

function findPath(grid, start, exit) {
    const pending = [start];
    const visited = new Set([`${start.row}:${start.column}`]);

    while (pending.length > 0) {
        const current = pending.shift();
        if (current.row === exit.row && current.column === exit.column) {
            return true;
        }

        [
            [-1, 0],
            [1, 0],
            [0, -1],
            [0, 1],
        ].forEach(([rowOffset, columnOffset]) => {
            const row = current.row + rowOffset;
            const column = current.column + columnOffset;
            const key = `${row}:${column}`;
            if (
                grid[row]?.[column] === 0
                && !visited.has(key)
            ) {
                visited.add(key);
                pending.push({ row, column });
            }
        });
    }

    return false;
}

test('maze generation creates a 19 by 19 grid with a valid path', () => {
    const grid = generateMaze();
    const exit = { row: MAZE_SIZE - 2, column: MAZE_SIZE - 2 };

    assert.equal(grid.length, MAZE_SIZE);
    assert.equal(grid.every((row) => row.length === MAZE_SIZE), true);
    assert.equal(grid[1][1], 0);
    assert.equal(grid[exit.row][exit.column], 0);
    assert.equal(findPath(grid, { row: 1, column: 1 }, exit), true);
});

test('maze movement blocks walls and reaches victory at the exit', () => {
    const game = createMazeGame();
    const originalRow = game.player.row;
    const originalColumn = game.player.column;

    assert.equal(moveMazePlayer(game, -1, 0), false);
    assert.equal(game.player.row, originalRow);
    assert.equal(game.player.column, originalColumn);

    game.player.row = game.exit.row;
    game.player.column = game.exit.column - 1;
    game.grid[game.exit.row][game.exit.column] = 0;
    assert.equal(moveMazePlayer(game, 0, 1), true);
    assert.equal(game.won, true);
    assert.equal(moveMazePlayer(game, 0, -1), false);
    assert.equal(game.player.row, game.exit.row);
    assert.equal(game.player.column, game.exit.column);
});

test('maze keeps the 30 second limit constant', () => {
    assert.equal(MAZE_TIME_LIMIT_SECONDS, 30);
});

test('maze normalizes invalid sizes consistently across grid, player and exit', () => {
    assert.equal(normalizeMazeSize(14), MAZE_SIZE);
    assert.equal(normalizeMazeSize(4), MAZE_SIZE);
    assert.equal(normalizeMazeSize(0), MAZE_SIZE);
    assert.equal(normalizeMazeSize(15.5), MAZE_SIZE);
    assert.equal(normalizeMazeSize(9), 9);

    [14, 4, 0, 15.5, undefined].forEach((invalidSize) => {
        const game = createMazeGame(invalidSize, createSeededRandom(7));
        assert.equal(game.size, MAZE_SIZE);
        assert.equal(game.grid.length, MAZE_SIZE);
        assert.equal(game.exit.row, MAZE_SIZE - 2);
        assert.equal(game.exit.column, MAZE_SIZE - 2);
        assert.equal(game.player.row, 1);
        assert.equal(game.player.column, 1);
        assert.equal(
            findShortestPathLength(game.grid, game.player, game.exit) > 0,
            true,
        );
    });

    const smallGame = createMazeGame(9, createSeededRandom(3));
    assert.equal(smallGame.size, 9);
    assert.equal(smallGame.grid.length, 9);
    assert.equal(smallGame.exit.row, 7);
    assert.equal(smallGame.exit.column, 7);
    assert.equal(findShortestPathLength(smallGame.grid, smallGame.player, smallGame.exit) > 0, true);
});

test('maze generation is deterministic for a seeded random source', () => {
    const first = createMazeGame(MAZE_SIZE, createSeededRandom(42));
    const second = createMazeGame(MAZE_SIZE, createSeededRandom(42));

    assert.deepEqual(first.grid, second.grid);
    assert.equal(first.shortestPathSteps, second.shortestPathSteps);
    assert.equal(first.remainingSteps, second.remainingSteps);
});

test('maze borders stay sealed', () => {
    for (let seed = 1; seed <= 5; seed += 1) {
        const grid = generateMaze(MAZE_SIZE, createSeededRandom(seed));
        grid.forEach((row, rowIndex) => {
            row.forEach((cell, columnIndex) => {
                const isBorder = rowIndex === 0
                    || columnIndex === 0
                    || rowIndex === MAZE_SIZE - 1
                    || columnIndex === MAZE_SIZE - 1;
                if (isBorder) {
                    assert.equal(cell, 1);
                }
            });
        });
    }
});

test('maze generated paths stay within the solvable 30 second range', () => {
    for (let seed = 1; seed <= 10; seed += 1) {
        const game = createMazeGame(MAZE_SIZE, createSeededRandom(seed));
        assert.equal(game.shortestPathSteps > 0, true);
        assert.equal(game.shortestPathSteps <= MAZE_MAX_PATH_STEPS, true);
        assert.equal(game.remainingSteps, game.shortestPathSteps);
    }
});

test('maze trail and remaining distance update on valid moves', () => {
    const game = createMazeGame(MAZE_SIZE, createSeededRandom(11));
    const openNeighbors = [
        [-1, 0],
        [1, 0],
        [0, -1],
        [0, 1],
    ].filter(([rowOffset, columnOffset]) => (
        game.grid[game.player.row + rowOffset]?.[game.player.column + columnOffset] === 0
    ));

    assert.equal(openNeighbors.length > 0, true);
    assert.equal(game.trail.length, 1);

    const [rowOffset, columnOffset] = openNeighbors[0];
    assert.equal(moveMazePlayer(game, rowOffset, columnOffset), true);
    assert.equal(game.trail.length, 2);
    assert.equal(
        game.remainingSteps,
        game.distances[game.player.row][game.player.column],
    );

    assert.equal(moveMazePlayer(game, -rowOffset, -columnOffset), true);
    assert.equal(game.trail.length, 3);
    assert.equal(game.player.row, 1);
    assert.equal(game.player.column, 1);
    assert.equal(game.remainingSteps, game.shortestPathSteps);
});

test('shortest path finder reports unreachable or walled starts', () => {
    const grid = [
        [1, 1, 1],
        [1, 1, 0],
        [1, 0, 0],
    ];

    assert.equal(findShortestPathLength(grid, { row: 1, column: 1 }, { row: 2, column: 2 }), -1);
    assert.equal(findShortestPathLength(grid, { row: 2, column: 1 }, { row: 2, column: 2 }), 1);
});
