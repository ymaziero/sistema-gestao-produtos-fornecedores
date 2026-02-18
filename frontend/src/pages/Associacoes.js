import React, { useState, useEffect } from 'react';
import { associacoesAPI, produtosAPI, fornecedoresAPI } from '../services/api';
import { formatCNPJ } from '../utils/formatters';
import './Pages.css';

function Associacoes() {
  const [associacoes, setAssociacoes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);
  const [form, setForm] = useState({ produto_id: '', fornecedor_id: '', preco_fornecedor: '' });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      setLoading(true);
      const [assocRes, prodRes, fornRes] = await Promise.all([
        associacoesAPI.getAll(),
        produtosAPI.getAll(),
        fornecedoresAPI.getAll()
      ]);
      setAssociacoes(assocRes.data);
      setProdutos(prodRes.data);
      setFornecedores(fornRes.data);
    } catch (error) {
      alert('Erro ao carregar dados');
    } finally {
      setLoading(false);
    }
  };

  const validarFormulario = () => {
    const newErrors = {};
    
    if (!form.produto_id) {
      newErrors.produto_id = 'Selecione um produto';
    }
    
    if (!form.fornecedor_id) {
      newErrors.fornecedor_id = 'Selecione um fornecedor';
    }
    
    if (form.preco_fornecedor && parseFloat(form.preco_fornecedor) <= 0) {
      newErrors.preco_fornecedor = 'Preço deve ser maior que zero';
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
      await associacoesAPI.create(form);
      setForm({ produto_id: '', fornecedor_id: '', preco_fornecedor: '' });
      setErrors({});
      carregarDados();
    } catch (error) {
      alert('Erro ao criar associação: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente remover esta associação?')) {
      try {
        await associacoesAPI.delete(id);
        carregarDados();
      } catch (error) {
        alert('Erro ao remover associação');
      }
    }
  };

  return (
    <div className="page-container">
      <h2 className="page-title">🔗 Associações Produto-Fornecedor</h2>
      
      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-grid">
          <div>
            <select
              value={form.produto_id}
              onChange={(e) => {
                setForm({ ...form, produto_id: e.target.value });
                if (errors.produto_id) setErrors({ ...errors, produto_id: '' });
              }}
              required
              className={`input-field ${errors.produto_id ? 'input-error' : ''}`}
            >
              <option value="">Selecione um Produto *</option>
              {produtos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.nome} - R$ {parseFloat(p.preco).toFixed(2)}
                </option>
              ))}
            </select>
            {errors.produto_id && <span className="error-message">{errors.produto_id}</span>}
          </div>
          
          <div>
            <select
              value={form.fornecedor_id}
              onChange={(e) => {
                setForm({ ...form, fornecedor_id: e.target.value });
                if (errors.fornecedor_id) setErrors({ ...errors, fornecedor_id: '' });
              }}
              required
              className={`input-field ${errors.fornecedor_id ? 'input-error' : ''}`}
            >
              <option value="">Selecione um Fornecedor *</option>
              {fornecedores.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.nome} - {formatCNPJ(f.cnpj)}
                </option>
              ))}
            </select>
            {errors.fornecedor_id && <span className="error-message">{errors.fornecedor_id}</span>}
          </div>
          
          <div>
            <input
              type="number"
              step="0.01"
              placeholder="Preço do Fornecedor"
              value={form.preco_fornecedor}
              onChange={(e) => {
                setForm({ ...form, preco_fornecedor: e.target.value });
                if (errors.preco_fornecedor) setErrors({ ...errors, preco_fornecedor: '' });
              }}
              className={`input-field ${errors.preco_fornecedor ? 'input-error' : ''}`}
            />
            {errors.preco_fornecedor && <span className="error-message">{errors.preco_fornecedor}</span>}
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            ➕ Criar Associação
          </button>
        </div>
      </form>

      {loading ? (
        <div className="loading">Carregando...</div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Produto</th>
                <th>Código</th>
                <th>Fornecedor</th>
                <th>CNPJ</th>
                <th>Preço Fornecedor</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {associacoes.map((assoc) => (
                <tr key={assoc.id}>
                  <td>{assoc.produto_nome}</td>
                  <td>{assoc.codigo_barras || '-'}</td>
                  <td>{assoc.fornecedor_nome}</td>
                  <td>{formatCNPJ(assoc.cnpj)}</td>
                  <td>
                    {assoc.preco_fornecedor 
                      ? `R$ ${parseFloat(assoc.preco_fornecedor).toFixed(2)}`
                      : '-'}
                  </td>
                  <td className="actions">
                    <button onClick={() => handleDelete(assoc.id)} className="btn-icon btn-delete">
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

export default Associacoes;
