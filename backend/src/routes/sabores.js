const express = require('express');
const { listarSabores } = require('../data/saboresDados');

const router = express.Router();

// GET /api/sabores: o cardápio vem do banco (V4)
router.get('/', async (req, res, next) => {
  try {
    res.json(await listarSabores());
  } catch (erro) {
    next(erro); // vai para o tratamento de erros do app.js (500 genérico)
  }
});

module.exports = router;
