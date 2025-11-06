const express = require('express');
const cors = require('cors');
const livrosRoutes = require('./routes/livros');
const vendasRoutes = require('./routes/vendas');
const authRoutes = require('./routes/auth');
const path = require('path');

const app = express();

// Configura o CORS para permitir requisições do frontend
app.use(cors({
  origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Aplica os middlewares
app.use(express.json());

// Serve arquivos estáticos do frontend Angular
app.use(express.static(path.join(__dirname, '../frontend/dist/frontend')));

// Rotas da API
app.use('/api/livros', livrosRoutes);
app.use('/api/vendas', vendasRoutes);
app.use('/api/auth', authRoutes);

// Rota de teste (antes do fallback)
app.get('/', (req, res) => {
  res.json({ message: 'Livraria API is running!' });
});

// Rota de fallback para o SPA Angular (deve ser a última)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/frontend/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor backend Node rodando na porta ${PORT}`);
});
