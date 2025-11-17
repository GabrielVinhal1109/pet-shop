// src/components/ProtectedRoute.jsx

import React from 'react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children }) {
    const token = localStorage.getItem('authToken');

    if (!token) {
        // Se não há token, redireciona para a página de login
        return <Navigate to="/login" replace />;
    }

    // Se há token, renderiza o componente "filho" (ex: o Dashboard)
    return children;
}

export default ProtectedRoute;