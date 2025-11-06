const express = require('express');
const router = express.Router();
const db = require('../config/database');

// POST /api/vendas registro de venda
router.post('/', (req, res) => {
  const { livro_id, quantidade, valor_total } = req.body;

  // validação de data
  if (!livro_id || !quantidade || quantidade <= 0) {
    return res.status(400).json({ error: 'Invalid sale data' });
  }

  // verifica estoque do livro
  db.query('SELECT estoque FROM livros WHERE id = ?', [livro_id], (err, results) => {
    if (err) {
      console.error('Error fetching book:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    if (results.length === 0) {
      return res.status(404).json({ error: 'Book not found' });
    }
    const estoqueAtual = results[0].estoque;
    // Check if there is enough stock for the sale
    if (estoqueAtual < quantidade) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }

    // registra a venda
    db.query(
      'INSERT INTO vendas (livro_id, quantidade, valor_total, data_venda) VALUES (?, ?, ?, NOW())',
      [livro_id, quantidade, valor_total],
      (err, result) => {
        if (err) {
          console.error('Error registering sale:', err);
          return res.status(500).json({ error: 'Error registering sale' });
        }

        // update do estoque e verifica
        db.query(
          'UPDATE livros SET estoque = estoque - ? WHERE id = ?',
          [quantidade, livro_id],
          (err) => {
            if (err) {
              console.error('Error updating stock:', err);
              return res.status(500).json({ error: 'Sale registered, but error updating stock' });
            }
            // resposta
            res.status(201).json({ message: 'Sale registered and stock updated' });
          }
        );
      }
    );
  });
});

module.exports = router; 