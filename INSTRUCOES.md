# 🚀 Instruções de Instalação e Execução

## Pré-requisitos
- Node.js (versão LTS recomendada)
- npm ou yarn

## 📦 Instalação

### Backend
```bash
cd backend
npm install
```

### Frontend
```bash
cd frontend
npm install
```

## ▶️ Execução

### 1. Iniciar o Backend (Porta 3001)
```bash
cd backend
npm start
```

### 2. Iniciar o Frontend (Porta 3000)
Em outro terminal:
```bash
cd frontend
npm start
```

### 3. Acessar a Aplicação
Abra o navegador em: http://localhost:3000

## 🧪 Testar a API com Insomnia

Importe as seguintes requisições:

### Produtos
- GET http://localhost:3001/api/produtos
- POST http://localhost:3001/api/produtos
- PUT http://localhost:3001/api/produtos/:id
- DELETE http://localhost:3001/api/produtos/:id

### Fornecedores
- GET http://localhost:3001/api/fornecedores
- POST http://localhost:3001/api/fornecedores
- PUT http://localhost:3001/api/fornecedores/:id
- DELETE http://localhost:3001/api/fornecedores/:id

### Associações
- GET http://localhost:3001/api/associacoes
- POST http://localhost:3001/api/associacoes
- DELETE http://localhost:3001/api/associacoes/:id

## 📝 Exemplo de JSON para POST

### Produto
```json
{
  "nome": "Notebook Dell",
  "descricao": "Notebook i7 16GB RAM",
  "preco": 3500.00,
  "codigo_barras": "7891234567890"
}
```

### Fornecedor
```json
{
  "nome": "Tech Distribuidora",
  "cnpj": "12.345.678/0001-90",
  "endereco": "Rua das Flores, 123",
  "telefone": "(11) 98765-4321",
  "email": "contato@techdist.com.br"
}
```

### Associação
```json
{
  "produto_id": 1,
  "fornecedor_id": 1,
  "preco_fornecedor": 3200.00
}
```
