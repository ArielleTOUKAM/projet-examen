process.env.DB_HOST = 'localhost';
process.env.DB_USER = 'root';
process.env.DB_PASSWORD = '16140@60320Mysql';
process.env.DB_NAME = 'taskflow';
process.env.JWT_SECRET = 'taskflow_secret_key_2024';
process.env.PORT = '5000';

const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/projects/:projectId/tasks', require('./routes/tasks'));

app.get('/', (req, res) => {
  res.json({ message: 'TaskFlow API is running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});