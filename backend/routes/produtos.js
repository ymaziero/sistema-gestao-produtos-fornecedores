const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  db.all('SELECT * FROM produtos ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  db.get('SELECT * FROM produtos WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json(row);
  });
});

router.post('/', (req, res) => {
  const { nome, descricao, preco, codigo_barras } = req.body;
  
  if (!nome || !preco) {
    return res.status(400).json({ error: 'Nome e preço são obrigatórios' });
  }

  if (parseFloat(preco) <= 0) {
    return res.status(400).json({ error: 'Preço deve ser maior que zero' });
  }

  if (codigo_barras && codigo_barras.length < 8) {
    return res.status(400).json({ error: 'Código de barras deve ter no mínimo 8 dígitos' });
  }

  db.run(
    'INSERT INTO produtos (nome, descricao, preco, codigo_barras) VALUES (?, ?, ?, ?)',
    [nome, descricao, preco, codigo_barras],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Código de barras já cadastrado' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: this.lastID, nome, descricao, preco, codigo_barras });
    }
  );
});

router.put('/:id', (req, res) => {
  const { nome, descricao, preco, codigo_barras } = req.body;
  
  if (preco && parseFloat(preco) <= 0) {
    return res.status(400).json({ error: 'Preço deve ser maior que zero' });
  }

  if (codigo_barras && codigo_barras.length < 8) {
    return res.status(400).json({ error: 'Código de barras deve ter no mínimo 8 dígitos' });
  }
  
  db.run(
    'UPDATE produtos SET nome = ?, descricao = ?, preco = ?, codigo_barras = ? WHERE id = ?',
    [nome, descricao, preco, codigo_barras, req.params.id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'Código de barras já cadastrado' });
        }
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Produto não encontrado' });
      }
      res.json({ id: req.params.id, nome, descricao, preco, codigo_barras });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM produtos WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Produto não encontrado' });
    }
    res.json({ message: 'Produto deletado com sucesso' });
  });
});

module.exports = router;
