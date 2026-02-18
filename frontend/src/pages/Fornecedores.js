import React, { useState, useEffect } from 'react';
import { fornecedoresAPI } from '../services/api';
import { formatCNPJ, formatTelefone, validarCNPJ, validarEmail } from '../utils/formatters';
import './Pages.css';

function Fornecedores() {
  const [fornecedores, setFornecedores] = useState([]);
  const [form, setForm] = useState({ nome: '', cnpj: '', endereco: '', telefone: '', email: '' });
  const [editando, setEditando] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    carregarFornecedores();
  }, []);

  const carregarFornecedores = async () => {
    try {
      setLoading(true);
      const response = await fornecedoresAPI.getAll();
      setFornecedores(response.data);
    } catch (error) {
      alert('Erro ao carregar fornecedores');
    } finally {
      setLoading(false);
    }
  };

  const validarFormulario = () => {
    const newErrors = {};
    
    if (!form.nome.trim()) {
      newErrors.nome = 'Nome é obrigatório';
    }
    
    if (!form.cnpj.trim()) {
      newErrors.cnpj = 'CNPJ é obrigatório';
    } else if (!validarCNPJ(form.cnpj)) {
      newErrors.cnpj = 'CNPJ inválido';
    }
    
    if (form.email && !validarEmail(form.email)) {
      newErrors.email = 'E-mail inválido';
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
      const dataToSend = {
        ...form,
        cnpj: form.cnpj.replace(/\D/g, ''),
        telefone: form.telefone.replace(/\D/g, '')
      };
      
      if (editando) {
        await fornecedoresAPI.update(editando, dataToSend);
      } else {
        await fornecedoresAPI.create(dataToSend);
      }
      setForm({ nome: '', cnpj: '', endereco: '', telefone: '', email: '' });
      setEditando(null);
      setErrors({});
      carregarFornecedores();
    } catch (error) {
      alert('Erro ao salvar fornecedor: ' + (error.response?.data?.error || error.message));
    }
  };

  const handleEdit = (fornecedor) => {
    setForm({
      ...fornecedor,
      cnpj: formatCNPJ(fornecedor.cnpj),
      telefone: formatTelefone(fornecedor.telefone)
    });
    setEditando(fornecedor.id);
    setErrors({});
  };
  
  const handleCNPJChange = (e) => {
    const formatted = formatCNPJ(e.target.value);
    setForm({ ...form, cnpj: formatted });
    if (errors.cnpj) {
      setErrors({ ...errors, cnpj: '' });
    }
  };
  
  const handleTelefoneChange = (e) => {
    const formatted = formatTelefone(e.target.value);
    setForm({ ...form, telefone: formatted });
  };

  const handleDelete = async (id) => {
    if (window.confirm('Deseja realmente excluir este fornecedor?')) {
      try {
        await fornecedoresAPI.delete(id);
        carregarFornecedores();
      } catch (error) {
        alert('Erro ao excluir fornecedor');
      }
    }
  };

  return (
    <div className="page-container">
      <h2 className="page-title">🏢 Gestão de Fornecedores</h2>
      
      <form onSubmit={handleSubmit} className="form-card">
        <div className="form-grid">
          <div>
            <input
              type="text"
              placeholder="Nome do Fornecedor *"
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
              placeholder="CNPJ * (00.000.000/0000-00)"
              value={form.cnpj}
              onChange={handleCNPJChange}
              required
              maxLength="18"
              className={`input-field ${errors.cnpj ? 'input-error' : ''}`}
            />
            {errors.cnpj && <span className="error-message">{errors.cnpj}</span>}
          </div>
          <div>
            <input
              type="text"
              placeholder="Telefone (00) 00000-0000"
              value={form.telefone}
              onChange={handleTelefoneChange}
              maxLength="15"
              className="input-field"
            />
          </div>
          <div>
            <input
              type="email"
              placeholder="E-mail"
              value={form.email}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (errors.email) setErrors({ ...errors, email: '' });
              }}
              className={`input-field ${errors.email ? 'input-error' : ''}`}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>
          <input
            type="text"
            placeholder="Endereço"
            value={form.endereco}
            onChange={(e) => setForm({ ...form, endereco: e.target.value })}
            className="input-field full-width"
          />
        </div>
        <div className="form-actions">
          <button type="submit" className="btn btn-primary">
            {editando ? '✏️ Atualizar' : '➕ Adicionar'}
          </button>
          {editando && (
            <button
              type="button"
              onClick={() => {
                setForm({ nome: '', cnpj: '', endereco: '', telefone: '', email: '' });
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
                <th>CNPJ</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {fornecedores.map((fornecedor) => (
                <tr key={fornecedor.id}>
                  <td>{fornecedor.nome}</td>
                  <td>{formatCNPJ(fornecedor.cnpj)}</td>
                  <td>{formatTelefone(fornecedor.telefone) || '-'}</td>
                  <td>{fornecedor.email || '-'}</td>
                  <td className="actions">
                    <button onClick={() => handleEdit(fornecedor)} className="btn-icon btn-edit">
                      ✏️
                    </button>
                    <button onClick={() => handleDelete(fornecedor.id)} className="btn-icon btn-delete">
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

export default Fornecedores;
