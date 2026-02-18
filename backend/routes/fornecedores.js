const express = require('express');
const router = express.Router();
const db = require('../database');
const { validarCNPJ, validarEmail } = require('../utils/validators');

router.get('/', (req, res) => {
  db.all('SELECT * FROM fornecedores ORDER BY created_at DESC', [], (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

router.get('/:id', (req, res) => {
  db.get('SELECT * FROM fornecedores WHERE id = ?', [req.params.id], (err, row) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!row) {
      return res.status(404).json({ error: 'Fornecedor não encontrado' });
    }
    res.json(row);
  });
});

router.post('/', (req, res) => {
  const { nome, cnpj, endereco, telefone, email } = req.body;
  
  if (!nome || !cnpj) {
    return res.status(400).json({ error: 'Nome e CNPJ são obrigatórios' });
  }

  if (!validarCNPJ(cnpj)) {
    return res.status(400).json({ error: 'CNPJ inválido' });
  }

  if (email && !validarEmail(email)) {
    return res.status(400).json({ error: 'E-mail inválido' });
  }

  db.run(
    'INSERT INTO fornecedores (nome, cnpj, endereco, telefone, email) VALUES (?, ?, ?, ?, ?)',
    [nome, cnpj, endereco, telefone, email],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'CNPJ já cadastrado' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: this.lastID, nome, cnpj, endereco, telefone, email });
    }
  );
});

router.put('/:id', (req, res) => {
  const { nome, cnpj, endereco, telefone, email } = req.body;
  
  if (cnpj && !validarCNPJ(cnpj)) {
    return res.status(400).json({ error: 'CNPJ inválido' });
  }

  if (email && !validarEmail(email)) {
    return res.status(400).json({ error: 'E-mail inválido' });
  }
  
  db.run(
    'UPDATE fornecedores SET nome = ?, cnpj = ?, endereco = ?, telefone = ?, email = ? WHERE id = ?',
    [nome, cnpj, endereco, telefone, email, req.params.id],
    function(err) {
      if (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
          return res.status(400).json({ error: 'CNPJ já cadastrado' });
        }
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Fornecedor não encontrado' });
      }
      res.json({ id: req.params.id, nome, cnpj, endereco, telefone, email });
    }
  );
});

router.delete('/:id', (req, res) => {
  db.run('DELETE FROM fornecedores WHERE id = ?', [req.params.id], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Fornecedor não encontrado' });
    }
    res.json({ message: 'Fornecedor deletado com sucesso' });
  });
});

module.exports = router;
