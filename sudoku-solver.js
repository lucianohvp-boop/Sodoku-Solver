'use strict';

class SudokuSolver {

  validate(puzzleString) {
    if (!puzzleString) {
      return { error: 'Required field missing' };
    }
    if (puzzleString.length !== 81) {
      return { error: 'Expected puzzle to be 81 characters long' };
    }
    if (/[^1-9.]/.test(puzzleString)) {
      return { error: 'Invalid characters in puzzle' };
    }
    return { valid: true };
  }

  // Convert puzzle string to 9x9 grid
  stringToGrid(puzzleString) {
    const grid = [];
    for (let i = 0; i < 9; i++) {
      grid.push(puzzleString.slice(i * 9, i * 9 + 9).split(''));
    }
    return grid;
  }

  // Convert row letter (A-I) to index (0-8)
  rowToIndex(row) {
    return 'ABCDEFGHI'.indexOf(row.toUpperCase());
  }

  checkRowPlacement(puzzleString, row, column, value) {
    const grid = this.stringToGrid(puzzleString);
    const rowIndex = this.rowToIndex(row);
    const colIndex = parseInt(column) - 1;

    // If cell already has that value, it's the same cell - valid
    if (grid[rowIndex][colIndex] === String(value)) return true;

    const rowValues = grid[rowIndex];
    return !rowValues.includes(String(value));
  }

  checkColPlacement(puzzleString, row, column, value) {
    const grid = this.stringToGrid(puzzleString);
    const rowIndex = this.rowToIndex(row);
    const colIndex = parseInt(column) - 1;

    if (grid[rowIndex][colIndex] === String(value)) return true;

    for (let r = 0; r < 9; r++) {
      if (grid[r][colIndex] === String(value)) return false;
    }
    return true;
  }

  checkRegionPlacement(puzzleString, row, column, value) {
    const grid = this.stringToGrid(puzzleString);
    const rowIndex = this.rowToIndex(row);
    const colIndex = parseInt(column) - 1;

    if (grid[rowIndex][colIndex] === String(value)) return true;

    const regionRowStart = Math.floor(rowIndex / 3) * 3;
    const regionColStart = Math.floor(colIndex / 3) * 3;

    for (let r = regionRowStart; r < regionRowStart + 3; r++) {
      for (let c = regionColStart; c < regionColStart + 3; c++) {
        if (grid[r][c] === String(value)) return false;
      }
    }
    return true;
  }

  // Check if placing value at (row, col) is valid in grid
  isValid(grid, row, col, value) {
    const val = String(value);

    // Check row
    if (grid[row].includes(val)) return false;

    // Check column
    for (let r = 0; r < 9; r++) {
      if (grid[r][col] === val) return false;
    }

    // Check 3x3 region
    const regionRowStart = Math.floor(row / 3) * 3;
    const regionColStart = Math.floor(col / 3) * 3;
    for (let r = regionRowStart; r < regionRowStart + 3; r++) {
      for (let c = regionColStart; c < regionColStart + 3; c++) {
        if (grid[r][c] === val) return false;
      }
    }

    return true;
  }

  // Recursive backtracking solver
  solveGrid(grid) {
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 9; col++) {
        if (grid[row][col] === '.') {
          for (let num = 1; num <= 9; num++) {
            if (this.isValid(grid, row, col, num)) {
              grid[row][col] = String(num);
              if (this.solveGrid(grid)) return true;
              grid[row][col] = '.';
            }
          }
          return false; // No valid number found
        }
      }
    }
    return true; // All cells filled
  }

  solve(puzzleString) {
    const validation = this.validate(puzzleString);
    if (validation.error) return validation;

    const grid = this.stringToGrid(puzzleString);
    const solved = this.solveGrid(grid);

    if (!solved) {
      return { error: 'Puzzle cannot be solved' };
    }

    const solution = grid.map(row => row.join('')).join('');
    return { solution };
  }
}

module.exports = SudokuSolver;
