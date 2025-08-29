const express = require('express');
const cors = require('cors');
const livrosRoutes = require('./routes/livros');
const vendasRoutes = require('./routes/vendas');
const path = require('path');

const app = express();

// Configuração do CORS para permitir requisições do frontend
app.use(cors({
  origin: ['http://localhost:4200', 'http://127.0.0.1:4200'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Middlewares
app.use(express.json());

// Servir arquivos estáticos do Angular
app.use(express.static(path.join(__dirname, '../frontend/dist/frontend')));

// Rotas da API
app.use('/api/livros', livrosRoutes);
app.use('/api/vendas', vendasRoutes);

// Endpoint de login para autenticação
app.post('/login', (req, res) => {
  const { user, senha } = req.body;
  if (user === 'admin' && senha === '123') {
    // Aqui você pode gerar um JWT real se quiser
    return res.json({ token: 'token-fake-exemplo' });
  }
  res.status(401).json({ error: 'Credenciais inválidas' });
});

// Rota de teste (deixe antes da fallback)
app.get('/', (req, res) => {
  res.json({ message: 'API de Livraria funcionando!' });
});

// Rota fallback para SPA Angular (deixe por último)
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/frontend/index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor backend Node rodando na porta ${PORT}`);
});
