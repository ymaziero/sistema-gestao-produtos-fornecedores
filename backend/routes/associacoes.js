const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const query = `
    SELECT 
      pf.id,
      pf.preco_fornecedor,
      p.id as produto_id,
      p.nome as produto_nome,
      p.codigo_barras,
      f.id as fornecedor_id,
      f.nome as fornecedor_nome,
      f.cnpj
    FROM produto_fornecedor pf
    JOIN produtos p ON pf.produto_id = p.id
    JOIN fornecedores f ON pf.fornecedor_id = f.id
    ORDER BY pf.created_at DESC
  `;
  
  db.all(query, [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/produto/:produtoId', (req, res) => {
  const query = `
    SELECT 
      f.id,
      f.nome,
      f.cnpj,
      f.telefone,
      f.email,
      pf.preco_fornecedor
    FROM produto_fornecedor pf
    JOIN fornecedores f ON pf.fornecedor_id = f.id
    WHERE pf.produto_id = ?
  `;
  
  db.all(query, [req.params.produtoId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/fornecedor/:fornecedorId', (req, res) => {
  const query = `
    SELECT 
      p.id,
      p.nome,
      p.descricao,
      p.preco,
      p.codigo_barras,
      pf.preco_fornecedor
    FROM produto_fornecedor pf
    JOIN produtos p ON pf.produto_id = p.id
    WHERE pf.fornecedor_id = ?
  `;
  
  db.all(query, [req.params.fornecedorId], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.post('/', (req, res) => {
  const { produto_id, fornecedor_id, preco_fornecedor } = req.body;
  
  if (!produto_id || !fornecedor_id) {
    return res.status(400).json({ error: 'Produto e fornecedor são obrigatórios' });
  }

  db.run(
    'INSERT INTO produto_fornecedor (produto_id, fornecedor_id, preco_fornecedor) VALUES (?, ?, ?)',
    [produto_id, fornecedor_id, preco_fornecedor],
    function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: this.lastID, produto_id, fornecedor_id, preco_fornecedor });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM produto_fornecedor WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Associação não encontrada' });
    }
    res.json({ message: 'Associação removida com sucesso' });
  });
});

module.exports = router;
