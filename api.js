'use strict';

const SudokuSolver = require('../controllers/sudoku-solver.js');

module.exports = function(app) {
  const solver = new SudokuSolver();

  app.route('/api/check').post((req, res) => {
    const { puzzle, coordinate, value } = req.body;

    // Check required fields
    if (!puzzle || !coordinate || !value) {
      return res.json({ error: 'Required field(s) missing' });
    }

    // Validate puzzle
    const validation = solver.validate(puzzle);
    if (validation.error) {
      return res.json(validation);
    }

    // Validate coordinate format (A-I)(1-9)
    const coordMatch = coordinate.match(/^([A-Ia-i])([1-9])$/);
    if (!coordMatch) {
      return res.json({ error: 'Invalid coordinate' });
    }

    // Validate value (1-9)
    if (!/^[1-9]$/.test(String(value))) {
      return res.json({ error: 'Invalid value' });
    }

    const row = coordMatch[1].toUpperCase();
    const col = coordMatch[2];

    const conflicts = [];

    if (!solver.checkRowPlacement(puzzle, row, col, value)) {
      conflicts.push('row');
    }
    if (!solver.checkColPlacement(puzzle, row, col, value)) {
      conflicts.push('column');
    }
    if (!solver.checkRegionPlacement(puzzle, row, col, value)) {
      conflicts.push('region');
    }

    if (conflicts.length === 0) {
      return res.json({ valid: true });
    }

    return res.json({ valid: false, conflict: conflicts });
  });

  app.route('/api/solve').post((req, res) => {
    const { puzzle } = req.body;

    if (!puzzle) {
      return res.json({ error: 'Required field missing' });
    }

    const result = solver.solve(puzzle);
    return res.json(result);
  });
};
