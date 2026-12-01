// Rotas do admin (V6). TODAS exigem a senha SENHA_ADMIN (.env).
const express = require('express');
const { exigirSenha } = require('../middlewares/autenticacao');
const { validarSabor, validarTaxa } = require('../services/validarSabor');
const { normalizarTelefone } = require('../services/validarPedido');
const { DIAS_RETENCAO } = require('../services/regras');
const {
  listarTodosSabores,
  saborExiste,
  criarSabor,
  atualizarSabor,
  alterarDisponibilidade,
  alterarAtivo,
  atualizarTaxaEntrega,
  atualizarHorario
} = require('../data/adminDados');
const { obterTaxaEntrega, obterHorario } = require('../data/configuracoesDados');
const { validarHorario, textoParaMinutos, minutosParaTexto } = require('../services/horario');
const { anonimizarAntigos, anonimizarPorTelefone } = require('../data/pedidosDados');

const router = express.Router();

// Vale para todas as rotas deste arquivo: sem senha certa -> 401
router.use(exigirSenha('SENHA_ADMIN'));

// Lê o :id da URL; devolve null se não for um inteiro positivo
function lerId(req) {
  const id = Number(req.params.id);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/admin/sabores
router.get('/sabores', async (req, res, next) => {
  try {
    res.json(await listarTodosSabores());
  } catch (erro) {
    next(erro);
  }
});

// POST /api/admin/sabores   { nome, precos: { P, M, G } }
router.post('/sabores', async (req, res, next) => {
  try {
    const problema = validarSabor(req.body);
    if (problema) {
      return res.status(problema.status).json({ erro: problema.erro });
    }
    const id = await criarSabor({ nome: req.body.nome.trim(), precos: req.body.precos });
    console.log(`Admin: sabor ${id} criado`);
    return res.status(201).json({ id });
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um sabor com esse nome.' });
    }
    return next(erro);
  }
});

// PUT /api/admin/sabores/:id   { nome, precos: { P, M, G } }
router.put('/sabores/:id', async (req, res, next) => {
  try {
    const id = lerId(req);
    if (!id) {
      return res.status(400).json({ erro: 'Id de sabor inválido.' });
    }
    const problema = validarSabor(req.body);
    if (problema) {
      return res.status(problema.status).json({ erro: problema.erro });
    }
    if (!(await saborExiste(id))) {
      return res.status(404).json({ erro: 'Sabor não encontrado.' });
    }
    await atualizarSabor(id, { nome: req.body.nome.trim(), precos: req.body.precos });
    console.log(`Admin: sabor ${id} atualizado`);
    return res.json({ id });
  } catch (erro) {
    if (erro.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ erro: 'Já existe um sabor com esse nome.' });
    }
    return next(erro);
  }
});

// Fábrica para as rotas que ligam/desligam um campo verdadeiro/falso do sabor
function rotaDeChave(campo, alterar) {
  return async (req, res, next) => {
    try {
      const id = lerId(req);
      if (!id) {
        return res.status(400).json({ erro: 'Id de sabor inválido.' });
      }
      const valor = req.body ? req.body[campo] : undefined;
      if (typeof valor !== 'boolean') {
        return res.status(400).json({ erro: `Informe "${campo}": true ou false.` });
      }
      if (!(await saborExiste(id))) {
        return res.status(404).json({ erro: 'Sabor não encontrado.' });
      }
      await alterar(id, valor);
      console.log(`Admin: sabor ${id} ${campo} = ${valor}`);
      return res.json({ id, [campo]: valor });
    } catch (erro) {
      return next(erro);
    }
  };
}

// PATCH /api/admin/sabores/:id/disponibilidade   { disponivel: false }  -> "esgotado" com um clique
router.patch('/sabores/:id/disponibilidade', rotaDeChave('disponivel', alterarDisponibilidade));

// PATCH /api/admin/sabores/:id/ativo   { ativo: false }  -> desativar (nunca apagar: histórico)
router.patch('/sabores/:id/ativo', rotaDeChave('ativo', alterarAtivo));

// GET /api/admin/taxa-entrega
router.get('/taxa-entrega', async (req, res, next) => {
  try {
    res.json({ taxaEntrega: await obterTaxaEntrega() });
  } catch (erro) {
    next(erro);
  }
});

// PUT /api/admin/taxa-entrega   { taxaEntrega: 600 }
router.put('/taxa-entrega', async (req, res, next) => {
  try {
    const valor = req.body ? req.body.taxaEntrega : undefined;
    const problema = validarTaxa(valor);
    if (problema) {
      return res.status(problema.status).json({ erro: problema.erro });
    }
    await atualizarTaxaEntrega(valor);
    console.log(`Admin: taxa de entrega = ${valor}`);
    return res.json({ taxaEntrega: valor });
  } catch (erro) {
    return next(erro);
  }
});

// V8: horário de funcionamento   GET / PUT { abertura: "18:00", fechamento: "23:30" }
router.get('/horario', async (req, res, next) => {
  try {
    const horario = await obterHorario();
    res.json({ abertura: minutosParaTexto(horario.abertura), fechamento: minutosParaTexto(horario.fechamento) });
  } catch (erro) {
    next(erro);
  }
});

router.put('/horario', async (req, res, next) => {
  try {
    const problema = validarHorario(req.body);
    if (problema) {
      return res.status(problema.status).json({ erro: problema.erro });
    }
    await atualizarHorario(textoParaMinutos(req.body.abertura), textoParaMinutos(req.body.fechamento));
    console.log(`Admin: horário ${req.body.abertura} às ${req.body.fechamento}`);
    return res.json({ abertura: req.body.abertura, fechamento: req.body.fechamento });
  } catch (erro) {
    return next(erro);
  }
});

// LGPD (docs/seguranca-lgpd.md, seção 6): pedido de eliminação de um titular
// POST /api/admin/anonimizar   { telefone }
router.post('/anonimizar', async (req, res, next) => {
  try {
    const telefone = req.body ? req.body.telefone : undefined;
    if (typeof telefone !== 'string' || telefone.replace(/\D/g, '').length < 10) {
      return res.status(400).json({ erro: 'Informe o telefone com DDD.' });
    }
    const quantidade = await anonimizarPorTelefone(normalizarTelefone(telefone));
    console.log(`Admin: ${quantidade} pedido(s) anonimizado(s) por pedido do titular`);
    return res.json({ anonimizados: quantidade });
  } catch (erro) {
    return next(erro);
  }
});

// LGPD (ADR-001): rotina dos 30 dias, agora também por um botão no admin
// POST /api/admin/anonimizar-antigos
router.post('/anonimizar-antigos', async (req, res, next) => {
  try {
    const quantidade = await anonimizarAntigos(DIAS_RETENCAO);
    console.log(`Admin: ${quantidade} pedido(s) com mais de ${DIAS_RETENCAO} dias anonimizado(s)`);
    return res.json({ anonimizados: quantidade });
  } catch (erro) {
    return next(erro);
  }
});

module.exports = router;
