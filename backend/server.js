const express = require('express');
const cors = require('cors');
const db = require('./database');
const produtosRouter = require('./routes/produtos');
const fornecedoresRouter = require('./routes/fornecedores');
const associacoesRouter = require('./routes/associacoes');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

app.use('/api/produtos', produtosRouter);
app.use('/api/fornecedores', fornecedoresRouter);
app.use('/api/associacoes', associacoesRouter);

app.get('/', (req, res) => {
  res.json({ message: 'API de Gestão de Produtos e Fornecedores' });
});

app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando em http://localhost:${PORT}`);
});
