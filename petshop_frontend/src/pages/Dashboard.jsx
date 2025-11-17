// src/pages/Dashboard.jsx

import React from 'react';
// 1. Importe Link e Outlet
import { useNavigate, Link, Outlet } from 'react-router-dom';
import './Dashboard.css';

function Dashboard() {
    const navigate = useNavigate();

    const handleLogout = () => {
        localStorage.removeItem('authToken');
        navigate('/login');
    };

    return (
        <div className="dashboard-container">
            <header className="dashboard-header">
                {/* ... (o conteúdo do header continua igual) ... */}
            </header>
            
            <nav className="dashboard-nav">
                {/* 2. Troque <a> por <Link> para navegação SPA */}
                <Link to="produtos">Cadastro de Produto</Link>
                <Link to="clientes">Cadastro de Cliente</Link>
                <Link to="vendas">Gestão de Vendas</Link>
            </nav>
            
            <main className="dashboard-content">
                {/* 3. Renderiza a sub-página (ex: ProdutoPage) aqui */}
                <Outlet />
            </main>
        </div>
    );
}

export default Dashboard;