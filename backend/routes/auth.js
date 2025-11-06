// Rotas de autenticação
const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt'); // Import bcrypt
const connection = require('../config/database'); // Import database connection

router.post('/login', (req, res) => {
  const { email, password } = req.body;

  connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      console.error('Erro de login:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    if (results.length === 0) {
      return res.status(401).send('Credenciais inválidas');
    }

    const user = results[0];
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (passwordMatch) {
      // In a real application, you would generate a JWT here
      res.status(200).json({ token: 'fake-jwt-token', role: user.role });
    } else {
      res.status(401).send('Credenciais inválidas');
    }
  });
});

router.post('/register', async (req, res) => {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).send('E-mail e senha são obrigatórios');
  }

  // Check if user already exists
  connection.query('SELECT * FROM users WHERE email = ?', [email], async (err, results) => {
    if (err) {
      console.error('Erro de registro:', err);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
    if (results.length > 0) {
      return res.status(409).send('Usuário já existe');
    }

    try {
      const hashedPassword = await bcrypt.hash(password, 10); // Hash password with salt rounds = 10

      // Validate and set role, default to 'viewer' if not provided or invalid
      const userRole = (role === 'admin' || role === 'viewer') ? role : 'viewer';

      connection.query(
        'INSERT INTO users (email, password, role) VALUES (?, ?, ?)',
        [email, hashedPassword, userRole],
        (err, result) => {
          if (err) {
            console.error('Erro de registro:', err);
            return res.status(500).json({ error: 'Erro interno do servidor' });
          }
          console.log('Novo usuário registrado:', { email, role: userRole });
          res.status(201).send('Usuário registrado com sucesso');
        }
      );
    } catch (hashError) {
      console.error('Erro ao hash da senha:', hashError);
      return res.status(500).json({ error: 'Erro interno do servidor' });
    }
  });
});

module.exports = router;