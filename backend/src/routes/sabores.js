const express = require('express');
const { sabores } = require('../data/sabores');

const router = express.Router();

// GET /api/sabores
router.get('/', (req, res) => {
  res.json(sabores);
});

module.exports = router;

