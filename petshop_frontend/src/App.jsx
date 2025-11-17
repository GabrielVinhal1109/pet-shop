// src/App.jsx

import React from 'react';
import { Routes, Route } from 'react-router-dom';

// 1. Importe o novo CSS e o novo Header
import './App.css';
import Header from './components/Header';

// Nossas páginas (como antes)
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import ProtectedRoute from './components/ProtectedRoute';
import ProdutoPage from './pages/ProdutoPage';
import ClientePage from './pages/ClientePage';
import VendaPage from './pages/VendaPage';

function App() {
  return (
    // 2. Use o "app-container" como wrapper principal
    <div className="app-container">
      
      {/* 3. Renderize o Header AQUI (fora das rotas) */}
      <Header />

      {/* 4. Envolva as rotas no "content-wrapper" */}
      <main className="content-wrapper">
        <Routes>
          {/* Rotas Públicas */}
          <Route path="/" element={<Login />} />
          <Route path="/login" element={<Login />} />
          
          {/* Rotas Protegidas (como antes) */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <Dashboard />
              </ProtectedRoute>
            }
          >
            <Route path="produtos" element={<ProdutoPage />} />
            <Route path="clientes" element={<ClientePage />} />
            <Route path="vendas" element={<VendaPage />} />
            <Route 
              index 
              element={
                <div style={{ textAlign: 'center', paddingTop: '2rem' }}>
                  <h1>Bem-vindo ao Sistema</h1>
                  <p>Selecione uma opção no menu acima para começar.</p>
                </div>
              } 
            />
          </Route>
        </Routes>
      </main>

    </div>
  );
}

export default App;