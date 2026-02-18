import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Produtos from './pages/Produtos';
import Fornecedores from './pages/Fornecedores';
import Associacoes from './pages/Associacoes';
import './App.css';

function App() {
  return (
    <Router>
      <div className="App">
        <nav className="navbar">
          <div className="nav-container">
            <h1 className="logo">📦 Gestão de Produtos</h1>
            <ul className="nav-menu">
              <li><Link to="/" className="nav-link">Produtos</Link></li>
              <li><Link to="/fornecedores" className="nav-link">Fornecedores</Link></li>
              <li><Link to="/associacoes" className="nav-link">Associações</Link></li>
            </ul>
          </div>
        </nav>

        <main className="main-content">
          <Routes>
            <Route path="/" element={<Produtos />} />
            <Route path="/fornecedores" element={<Fornecedores />} />
            <Route path="/associacoes" element={<Associacoes />} />
          </Routes>
        </main>

        <footer className="footer">
          <p>FACULDADE GRAN - Projeto Integrador © 2026</p>
        </footer>
      </div>
    </Router>
  );
}

export default App;
