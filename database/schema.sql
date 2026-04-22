CREATE DATABASE IF NOT EXISTS taskflow;
USE taskflow;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nom VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'member') DEFAULT 'member',
  date_inscription DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE projects (
  id INT AUTO_INCREMENT PRIMARY KEY,
  titre VARCHAR(200) NOT NULL,
  description TEXT,
  createur_id INT NOT NULL,
  date_creation DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (createur_id) REFERENCES users(id) ON DELETE CASCADE
);

CREATE TABLE tasks (
  id INT AUTO_INCREMENT PRIMARY KEY,
  projet_id INT NOT NULL,
  titre VARCHAR(200) NOT NULL,
  description TEXT,
  assigne_a INT,
  statut ENUM('todo', 'inprogress', 'done') DEFAULT 'todo',
  echeance DATE,
  FOREIGN KEY (projet_id) REFERENCES projects(id) ON DELETE CASCADE,
  FOREIGN KEY (assigne_a) REFERENCES users(id) ON DELETE SET NULL
);