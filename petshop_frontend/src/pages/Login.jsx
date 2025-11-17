// src/pages/Login.jsx

import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';
// 1. Importe o useNavigate
import { useNavigate } from 'react-router-dom';

function Login() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    
    // 2. Instancie o navigate
    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        try {
            const response = await axios.post('http://localhost:8000/api/login/', {
                username: username,
                password: password,
            });
            
            const token = response.data.token;
            localStorage.setItem('authToken', token);
            
            // 3. (MUDANÇA AQUI) Substitua o 'alert' pelo 'navigate'
            // alert('Login realizado com sucesso!');
            navigate('/dashboard'); // Redireciona para o Dashboard

        } catch (err) {
            // ... (o resto da função 'handleSubmit' continua igual) ...
            if (err.response && err.response.status === 400) {
                setError('Usuário ou senha inválidos. Tente novamente.');
            } else {
                setError('Erro de conexão com o servidor. Tente mais tarde.');
                console.error('Erro no login:', err);
            }
        }
    };

    return (
        <div className="login-container">
            <form className="login-form" onSubmit={handleSubmit}>
                <h2>Login - Amigo Fiel</h2>
                
                {/* VERIFIQUE SE ESTE BLOCO INTEIRO EXISTE 
                */}
                <div className="input-group">
                    <label htmlFor="username">Usuário</label>
                    <input
                        type="text"
                        id="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        required
                    />
                </div>
                
                {/* E VERIFIQUE SE ESTE BLOCO TAMBÉM EXISTE 
                */}
                <div className="input-group">
                    <label htmlFor="password">Senha</label>
                    <input
                        type="password"
                        id="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                    />
                </div>
                
                {/* Esta parte está aparecendo (quando dá erro) */}
                {error && <p className="error-message">{error}</p>}
                
                {/* Esta parte também está aparecendo */}
                <button type="submit">Entrar</button>
            </form>
        </div>
    );
}

export default Login;