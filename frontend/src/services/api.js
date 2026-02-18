import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const produtosAPI = {
  getAll: () => api.get('/produtos'),
  getById: (id) => api.get(`/produtos/${id}`),
  create: (data) => api.post('/produtos', data),
  update: (id, data) => api.put(`/produtos/${id}`, data),
  delete: (id) => api.delete(`/produtos/${id}`),
};

export const fornecedoresAPI = {
  getAll: () => api.get('/fornecedores'),
  getById: (id) => api.get(`/fornecedores/${id}`),
  create: (data) => api.post('/fornecedores', data),
  update: (id, data) => api.put(`/fornecedores/${id}`, data),
  delete: (id) => api.delete(`/fornecedores/${id}`),
};

export const associacoesAPI = {
  getAll: () => api.get('/associacoes'),
  getByProduto: (produtoId) => api.get(`/associacoes/produto/${produtoId}`),
  getByFornecedor: (fornecedorId) => api.get(`/associacoes/fornecedor/${fornecedorId}`),
  create: (data) => api.post('/associacoes', data),
  delete: (id) => api.delete(`/associacoes/${id}`),
};

export default api;
