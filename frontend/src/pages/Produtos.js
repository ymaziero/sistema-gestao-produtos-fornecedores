import React, { useState, useEffect } from 'react';
import { produtosAPI } from '../services/api';
import { formatCodigoBarras } from '../utils/formatters';
import './Pages.css';

function Produtos() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState({ nome: '', descricao: '', preco: '', codigo_barras: '' });
  const [editando, setEditando] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    carregarProdutos();
  }, []);

  const carregarProdutos = async () => {
    try {
      setLoading(true);
      const response = await produtosAPI.getAll();
      setProdutos(response.data);
    } catch (error) {
      alert('Erro ao carregar produtos');
    } finally {
      setLoading(false);
    }
  };

  const validarFormulario = () => {
    const newErrors = {};
    
    if (!form.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }
    
    if (!form.preco || parseFloat(form.preco) <= 0) {
      newErrors.preco = 'Preço deve ser maior que zero';
    }
    
    if (form.codigo_barras && form.codigo_barras.length < 8) {
      newErrors.codigo_barras = 'Código de barras deve ter no mínimo 8 dígitos';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validarFormulario()) {
      return;
    }
    
    try {
      if (editando) {
        await produtosAPI.update(editando, form);
      } else {
        await produtosAPI.create(form);
      }
      setForm({ nome: '', descricao: '', preco: '', codigo_barras: '' });
      setEditando(null);
      setErrors({});
      carregarProdutos();
    } catch (error) {
      alert('Erro ao salvar produto: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEdit = (produto) => {
    setForm(produto);
    setEditando(produto.id);
    setErrors({});
  };
  
  const handleCodigoBarrasChange = (e) => {
    const formatted = formatCodigoBarras(e.target.value);
    setForm({ ...form, codigo_barras: formatted });
    if (errors.codigo_barras) {
      setErrors({ ...errors, codigo_barras: '' });
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir este produto?')) {
      try {
        await produtosAPI.delete(id);
        carregarProdutos();
      } catch (error) {
        alert('Erro ao excluir produto');
      }
    }
  };

  return (
    <div className="page-container">
      <h2 className="page-title">📦 Gestão de Produtos</h2>
      
      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-grid">
          <div>
            <input
              type="text"
              placeholder="Nome do Produto *"
              value={form.nome}
              onChange={(e) => {
                setForm({ ...form, nome: e.target.value });
                if (errors.nome) setErrors({ ...errors, nome: '' });
              }}
              required
              className={`input-field ${errors.nome ? 'input-error' : ''}`}
            />
            {errors.nome && <span className="error-message">{errors.nome}</span>}
          </div>
          <div>
            <input
              type="text"
              placeholder="Código de Barras (EAN-13)"
              value={form.codigo_barras}
              onChange={handleCodigoBarrasChange}
              maxLength="13"
              className={`input-field ${errors.codigo_barras ? 'input-error' : ''}`}
            />
            {errors.codigo_barras && <span className="error-message">{errors.codigo_barras}</span>}
          </div>
          <div>
            <input
              type="number"
              step="0.01"
              placeholder="Preço *"
              value={form.preco}
              onChange={(e) => {
                setForm({ ...form, preco: e.target.value });
                if (errors.preco) setErrors({ ...errors, preco: '' });
              }}
              required
              className={`input-field ${errors.preco ? 'input-error' : ''}`}
            />
            {errors.preco && <span className="error-message">{errors.preco}</span>}
          </div>
          <div>
            <input
              type="text"
              placeholder="Descrição"
              value={form.descricao}
              onChange={(e) => setForm({ ...form, descricao: e.target.value })}
              className="input-field"
            />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editando ? '✏️ Atualizar' : '➕ Adicionar'}
          </button>
          {editando && (
            <button
              type="button"
              onClick={() => {
                setForm({ nome: '', descricao: '', preco: '', codigo_barras: '' });
                setEditando(null);
              }}
              className="btn btn-secondary"
            >
              ❌ Cancelar
            </button>
          )}
        </div>
      </form>

      {loading ? (
        <div className="loading">Carregando...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Nome</th>
                <th>Código</th>
                <th>Preço</th>
                <th>Descrição</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {produtos.map((produto) => (
                <tr key={produto.id}>
                  <td>{produto.nome}</td>
                  <td>{produto.codigo_barras || '-'}</td>
                  <td>R$ {parseFloat(produto.preco).toFixed(2)}</td>
                  <td>{produto.descricao || '-'}</td>
                  <td className="actions">
                    <button onClick={() => handleEdit(produto)} className="btn-icon btn-edit">
                      ✏️
                    </button>
                    <button onClick={() => handleDelete(produto.id)} className="btn-icon btn-delete">
                      🗑️
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Produtos;
