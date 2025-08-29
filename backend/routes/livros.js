const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/livros - Listar todos os livros
router.get('/', (req, res) => {
  db.query('SELECT * FROM livros ORDER BY id DESC', (err, results) => {
    if (err) {
      console.error('Erro ao buscar livros:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    res.json(results);
  });
});

// GET /api/livros/:id - Buscar livro por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('SELECT * FROM livros WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Erro ao buscar livro:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Livro não encontrado' });
    }
    res.json(results[0]);
  });
});

// POST /api/livros - Criar novo livro
router.post('/', (req, res) => {
  const { titulo, autor, preco, estoque, ano, genero, descricao } = req.body;
  
  // Validação: título e autor obrigatórios
  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ error: 'Título é obrigatório' });
  }
  if (!autor || !autor.trim()) {
    return res.status(400).json({ error: 'Autor é obrigatório' });
  }
  
  const livro = {
    titulo: titulo.trim(),
    autor: autor.trim(),
    preco: preco || 0,
    estoque: estoque || 0,
    ano: ano || null,
    genero: genero || null,
    descricao: descricao || null
  };
  
  db.query(
    'INSERT INTO livros (titulo, autor, preco, estoque, ano, genero, descricao) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [livro.titulo, livro.autor, livro.preco, livro.estoque, livro.ano, livro.genero, livro.descricao],
    (err, result) => {
      if (err) {
        console.error('Erro ao criar livro:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      res.status(201).json({ 
        id: result.insertId,
        message: 'Livro criado com sucesso',
        livro: { ...livro, id: result.insertId }
      });
    }
  );
});

// PUT /api/livros/:id - Atualizar livro
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { titulo, autor, preco, estoque, ano, genero, descricao } = req.body;
  
  // Validação: título e autor obrigatórios
  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ error: 'Título é obrigatório' });
  }
  if (!autor || !autor.trim()) {
    return res.status(400).json({ error: 'Autor é obrigatório' });
  }
  
  const livro = {
    titulo: titulo.trim(),
    autor: autor.trim(),
    preco: preco || 0,
    estoque: estoque || 0,
    ano: ano || null,
    genero: genero || null,
    descricao: descricao || null
  };
  
  db.query(
    'UPDATE livros SET titulo=?, autor=?, preco=?, estoque=?, ano=?, genero=?, descricao=? WHERE id=?',
    [livro.titulo, livro.autor, livro.preco, livro.estoque, livro.ano, livro.genero, livro.descricao, id],
    (err, result) => {
      if (err) {
        console.error('Erro ao atualizar livro:', err);
        return res.status(500).json({ error: 'Erro interno do servidor' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Livro não encontrado' });
      }
      res.json({ 
        message: 'Livro atualizado com sucesso',
        livro: { ...livro, id: parseInt(id) }
      });
    }
  );
});

// DELETE /api/livros/:id - Deletar livro
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('DELETE FROM livros WHERE id=?', [id], (err, result) => {
    if (err) {
      console.error('Erro ao deletar livro:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Livro não encontrado' });
    }
    res.json({ message: 'Livro deletado com sucesso' });
  });
});

module.exports = router;
