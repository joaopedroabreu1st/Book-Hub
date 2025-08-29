// Importa as dependências necessárias
const express = require('express');
const router = express.Router();
const db = require('../config/database');

// Rota POST /api/vendas - Registra uma venda e atualiza o estoque do livro
router.post('/', (req, res) => {
  // Extrai os dados do corpo da requisição
  const { livro_id, quantidade, valor_total } = req.body;

  // Validação simples dos dados recebidos
  if (!livro_id || !quantidade || quantidade <= 0) {
    return res.status(400).json({ error: 'Dados da venda inválidos' });
  }

  // Busca o livro no banco para checar o estoque atual
  db.query('SELECT estoque FROM livros WHERE id = ?', [livro_id], (err, results) => {
    if (err) {
      console.error('Erro ao buscar livro:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Livro não encontrado' });
    }
    const estoqueAtual = results[0].estoque;
    // Verifica se há estoque suficiente para a venda
    if (estoqueAtual < quantidade) {
      return res.status(400).json({ error: 'Estoque insuficiente' });
    }

    // Registra a venda na tabela vendas
    db.query(
      'INSERT INTO vendas (livro_id, quantidade, valor_total, data_venda) VALUES (?, ?, ?, NOW())',
      [livro_id, quantidade, valor_total],
      (err, result) => {
        if (err) {
          console.error('Erro ao registrar venda:', err);
          return res.status(500).json({ error: 'Erro ao registrar venda' });
        }

        // Atualiza o estoque do livro após a venda
        db.query(
          'UPDATE livros SET estoque = estoque - ? WHERE id = ?',
          [quantidade, livro_id],
          (err) => {
            if (err) {
              console.error('Erro ao atualizar estoque:', err);
              return res.status(500).json({ error: 'Venda registrada, mas erro ao atualizar estoque' });
            }
            // Responde com sucesso se tudo ocorreu bem
            res.status(201).json({ message: 'Venda registrada e estoque atualizado' });
          }
        );
      }
    );
  });
});

// Exporta o router para ser usado no app principal
module.exports = router; 