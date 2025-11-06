require('dotenv').config();
const mysql = require('mysql2');

// Configuração da conexão com o banco de dados
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'joaoluck',
  database: 'livraria'
});

// Conecta ao banco de dados
connection.connect((err) => {
  if (err) {
    console.error('Error connecting to MySQL:', err);
    console.error('Check if MySQL is running and credentials are correct');
    return;
  }
  console.log('Conectado ao banco de dados MySQL com sucesso!');
});

module.exports = connection;