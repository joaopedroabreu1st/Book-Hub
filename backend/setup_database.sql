-- Drop the database if it exists to ensure a clean setup
DROP DATABASE IF EXISTS livraria;

-- Create the livraria database
CREATE DATABASE livraria CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Use the newly created database
USE livraria;

-- Create the livros table
CREATE TABLE livros (
    id INT AUTO_INCREMENT PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    autor VARCHAR(255) NOT NULL,
    preco DECIMAL(10, 2) DEFAULT 0.00,
    estoque INT DEFAULT 0,
    ano INT,
    genero VARCHAR(100),
    descricao TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Insert some sample data into the livros table
INSERT INTO livros (titulo, autor, preco, estoque, ano, genero, descricao) VALUES
('O Senhor dos Anéis', 'J.R.R. Tolkien', 49.90, 100, 1954, 'Fantasia', 'Uma jornada épica pela Terra Média.'),
('1984', 'George Orwell', 29.50, 75, 1949, 'Distopia', 'Um futuro sombrio sob um regime totalitário.'),
('Dom Quixote', 'Miguel de Cervantes', 35.00, 50, 1605, 'Clássico', 'As aventuras de um fidalgo que enlouquece lendo romances de cavalaria.'),
('Pequeno Príncipe', 'Antoine de Saint-Exupéry', 19.99, 120, 1943, 'Fábula', 'Uma história poética sobre a vida, o amor e a perda.');

-- Create the vendas table
CREATE TABLE vendas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    livro_id INT NOT NULL,
    quantidade INT NOT NULL,
    valor_total DECIMAL(10, 2) NOT NULL,
    data_venda TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (livro_id) REFERENCES livros(id) ON DELETE CASCADE
);

-- Create the users table
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    role ENUM('admin', 'viewer') DEFAULT 'viewer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);