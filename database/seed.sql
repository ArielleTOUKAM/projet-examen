USE taskflow;

INSERT INTO users (nom, email, password, role) VALUES
('Admin User', 'admin@taskflow.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin'),
('Jean Member', 'jean@taskflow.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'member'),
('Sis Member', 'ellesnailedit@taskflow.com', '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'member');

INSERT INTO projects (titre, description, createur_id) VALUES
('Website Redesign', 'Redesign the company website', 1),
('Mobile App', 'Build a mobile application', 1),
('API Integration', 'Integrate third-party APIs', 2);

INSERT INTO tasks (projet_id, titre, description, assigne_a, statut, echeance) VALUES
(1, 'Design mockups', 'Create UI mockups', 2, 'done', '2024-12-01'),
(1, 'Frontend development', 'Build React components', 2, 'inprogress', '2024-12-15'),
(2, 'Setup project', 'Initialize mobile project', 3, 'todo', '2024-12-20'),
(3, 'API documentation', 'Document all endpoints', 3, 'todo', '2024-12-25');