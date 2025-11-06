const express = require('express');
const router = express.Router();
const db = require('../config/database');

// GET /api/livros - lista todos os livros
router.get('/', (req, res) => {
  db.query('SELECT * FROM livros ORDER BY id DESC', (err, results) => {
    if (err) {
      console.error('Error fetching books:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    res.json(results);
  });
});

// GET /api/livros/:id - get livro id
router.get('/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('SELECT * FROM livros WHERE id = ?', [id], (err, results) => {
    if (err) {
      console.error('Error fetching book:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    if (results.length === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json(results[0]);
  });
});

// POST /api/livros - Create new book
router.post('/', (req, res) => {
  const { titulo, autor, preco, estoque, ano, genero, descricao } = req.body;
  
  // Validation: title and author are required
  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (!autor || !autor.trim()) {
    return res.status(400).json({ error: 'Author is required' });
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
        console.error('Error creating book:', err);
        return res.status(500).json({ error: 'Internal server error' });
      }
      res.status(201).json({ 
        id: result.insertId,
        message: 'Book created successfully',
        livro: { ...livro, id: result.insertId }
      });
    }
  );
});

// PUT /api/livros/:id - Update book
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { titulo, autor, preco, estoque, ano, genero, descricao } = req.body;
  
  // Validation: title and author are required
  if (!titulo || !titulo.trim()) {
    return res.status(400).json({ error: 'Title is required' });
  }
  if (!autor || !autor.trim()) {
    return res.status(400).json({ error: 'Author is required' });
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
        console.error('Error updating book:', err);
        return res.status(500).json({ error: 'Internal server error' });
      }
      if (result.affectedRows === 0) {
        return res.status(404).json({ message: 'Book not found' });
      }
      res.json({ 
        message: 'Book updated successfully',
        livro: { ...livro, id: parseInt(id) }
      });
    }
  );
});

// DELETE /api/livros/:id - Delete book
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  
  db.query('DELETE FROM livros WHERE id=?', [id], (err, result) => {
    if (err) {
      console.error('Error deleting book:', err);
      return res.status(500).json({ error: 'Internal server error' });
    }
    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Book not found' });
    }
    res.json({ message: 'Book deleted successfully' });
  });
});

module.exports = router;

