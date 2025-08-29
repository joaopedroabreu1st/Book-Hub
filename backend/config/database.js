require('dotenv').config();
const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'joaoluck',
  database: 'livraria'
});

connection.connect((err) => {
  if (err) {
    console.error('Erro ao conectar ao MySQL:', err);
    console.error('Verifique se o MySQL está rodando e as credenciais estão corretas');
    return;
  }
  console.log('Conectado ao banco MySQL com sucesso!');
});

module.exports = connection; 