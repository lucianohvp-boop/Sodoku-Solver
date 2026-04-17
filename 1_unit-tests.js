'use strict';

const chai = require('chai');
const assert = chai.assert;

const SudokuSolver = require('../controllers/sudoku-solver.js');
const { puzzlesAndSolutions } = require('../controllers/puzzle-strings.js');

const solver = new SudokuSolver();

const validPuzzle = puzzlesAndSolutions[0][0];
const validSolution = puzzlesAndSolutions[0][1];

suite('Unit Tests', () => {

  suite('Puzzle Validation', () => {

    test('Logic handles a valid puzzle string of 81 characters', () => {
      const result = solver.validate(validPuzzle);
      assert.isTrue(result.valid);
    });

    test('Logic handles a puzzle string with invalid characters (not 1-9 or .)', () => {
      const invalidPuzzle = validPuzzle.replace('.', 'X');
      const result = solver.validate(invalidPuzzle);
      assert.equal(result.error, 'Invalid characters in puzzle');
    });

    test('Logic handles a puzzle string that is not 81 characters in length', () => {
      const shortPuzzle = validPuzzle.slice(0, 80);
      const result = solver.validate(shortPuzzle);
      assert.equal(result.error, 'Expected puzzle to be 81 characters long');
    });

  });

  suite('Row Placement', () => {

    test('Logic handles a valid row placement', () => {
      // First dot in the puzzle
      const dotIndex = validPuzzle.indexOf('.');
      const row = 'ABCDEFGHI'[Math.floor(dotIndex / 9)];
      const col = (dotIndex % 9) + 1;
      const validValue = validSolution[dotIndex];
      const result = solver.checkRowPlacement(validPuzzle, row, String(col), validValue);
      assert.isTrue(result);
    });

    test('Logic handles an invalid row placement', () => {
      // Row A already has 1 at index 0
      const puzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
      // Row A: 1 . 5 . . 2 . 8 4 => '1' is already in row A at col 1
      const result = solver.checkRowPlacement(puzzle, 'A', '2', '1');
      assert.isFalse(result);
    });

  });

  suite('Column Placement', () => {

    test('Logic handles a valid column placement', () => {
      const dotIndex = validPuzzle.indexOf('.');
      const row = 'ABCDEFGHI'[Math.floor(dotIndex / 9)];
      const col = (dotIndex % 9) + 1;
      const validValue = validSolution[dotIndex];
      const result = solver.checkColPlacement(validPuzzle, row, String(col), validValue);
      assert.isTrue(result);
    });

    test('Logic handles an invalid column placement', () => {
      // Column 1 already has '1' (first char is '1')
      const puzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
      // Col 1 has values from rows A-I; '1' is at row A col 1
      // Try to place '1' in col 1, row B => invalid
      const result = solver.checkColPlacement(puzzle, 'B', '1', '1');
      assert.isFalse(result);
    });

  });

  suite('Region Placement', () => {

    test('Logic handles a valid region (3x3 grid) placement', () => {
      const dotIndex = validPuzzle.indexOf('.');
      const row = 'ABCDEFGHI'[Math.floor(dotIndex / 9)];
      const col = (dotIndex % 9) + 1;
      const validValue = validSolution[dotIndex];
      const result = solver.checkRegionPlacement(validPuzzle, row, String(col), validValue);
      assert.isTrue(result);
    });

    test('Logic handles an invalid region (3x3 grid) placement', () => {
      // Top-left region (rows A-C, cols 1-3): has 1, 5, 6, 3
      const puzzle = '1.5..2.84..63.12.7.2..5.....9..1....8.2.3674.3.7.2..9.47...8..1..16....926914.37.';
      // Try to place '1' in region (A-C, 1-3), e.g. row B col 2
      const result = solver.checkRegionPlacement(puzzle, 'B', '2', '1');
      assert.isFalse(result);
    });

  });

  suite('Solver', () => {

    test('Valid puzzle strings pass the solver', () => {
      const result = solver.solve(validPuzzle);
      assert.property(result, 'solution');
      assert.notProperty(result, 'error');
    });

    test('Invalid puzzle strings fail the solver', () => {
      const invalidPuzzle = validPuzzle.replace('.', 'X');
      const result = solver.solve(invalidPuzzle);
      assert.property(result, 'error');
    });

    test('Solver returns the expected solution for an incomplete puzzle', () => {
      puzzlesAndSolutions.forEach(([puzzle, solution]) => {
        const result = solver.solve(puzzle);
        assert.equal(result.solution, solution);
      });
    });

  });

});
