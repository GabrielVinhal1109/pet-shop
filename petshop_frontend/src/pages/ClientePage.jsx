// src/pages/ClientePage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ClientePage.css'; // Vamos criar este CSS (baseado no de Produtos)

// Estado inicial para o formulário
const formInicial = {
    nome: '',
    email: '',
    telefone: '',
};

function ClientePage() {
    const [clientes, setClientes] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    
    // Estados do formulário
    const [formData, setFormData] = useState(formInicial);
    const [editingId, setEditingId] = useState(null);
    const [formError, setFormError] = useState('');
    
    const navigate = useNavigate();
    const token = localStorage.getItem('authToken');

    // --- FUNÇÃO DE BUSCAR (READ) ---
    const fetchClientes = async () => {
        if (!token) {
            navigate('/login');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.get(
                `http://localhost:8000/api/clientes/?search=${searchTerm}`, 
                {
                    headers: { 'Authorization': `Token ${token}` }
                }
            );
            setClientes(response.data);
            setError('');
        } catch (err) {
            console.error("Erro ao buscar clientes:", err);
            setError('Falha ao carregar clientes.');
            if (err.response && err.response.status === 401) navigate('/login');
        } finally {
            setLoading(false);
        }
    };

    // useEffect para buscar clientes
    useEffect(() => {
        fetchClientes();
    }, [searchTerm, navigate, token]);

    // --- FUNÇÕES DO FORMULÁRIO ---
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Prepara o formulário para EDIÇÃO
    const handleEditClick = (cliente) => {
        setFormData(cliente);
        setEditingId(cliente.id);
        setFormError('');
        window.scrollTo(0, 0);
    };

    // Limpa o formulário
    const handleCancelEdit = () => {
        setFormData(formInicial);
        setEditingId(null);
        setFormError('');
    };

    // Validador de Email simples (como solicitado: @ e .)
    const isEmailValid = (email) => {
        return email.includes('@') && email.includes('.');
    };

    // Função principal: CREATE (POST) ou UPDATE (PUT)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        // 4️⃣ Validação de E-mail
        if (!isEmailValid(formData.email)) {
            setFormError('O e-mail deve conter "@" e "." para ser considerado válido.');
            return;
        }
        if (!formData.nome) {
            setFormError('O nome do cliente não pode ser vazio.');
            return;
        }
        
        const config = {
            headers: { 'Authorization': `Token ${token}` }
        };

        try {
            if (editingId) {
                // --- ATUALIZAR (UPDATE / PUT) ---
                const response = await axios.put(
                    `http://localhost:8000/api/clientes/${editingId}/`, 
                    formData, 
                    config
                );
                setClientes(clientes.map(c => c.id === editingId ? response.data : c));
                alert('Cliente atualizado com sucesso!');

            } else {
                // --- CRIAR (CREATE / POST) ---
                const response = await axios.post(
                    'http://localhost:8000/api/clientes/', 
                    formData, 
                    config
                );
                setClientes([...clientes, response.data]);
                alert('Cliente adicionado com sucesso!');
            }
            handleCancelEdit(); // Limpa o formulário

        } catch (err) {
            console.error('Erro ao salvar cliente:', err.response?.data);
            // Nossa API (Django) já valida se o email é único
            if (err.response?.data?.email) {
                 setFormError('Este e-mail já está cadastrado.');
            } else {
                 setFormError('Erro ao salvar. Verifique os dados e tente novamente.');
            }
        }
    };

    // --- FUNÇÃO DE DELETAR (DELETE) ---
    const handleDelete = async (idCliente) => {
        if (!window.confirm('Tem certeza que deseja excluir este cliente?')) {
            return;
        }

        try {
            await axios.delete(
                `http://localhost:8000/api/clientes/${idCliente}/`,
                {
                    headers: { 'Authorization': `Token ${token}` }
                }
            );
            setClientes(clientes.filter(c => c.id !== idCliente));
            alert('Cliente excluído com sucesso!');

        } catch (err) {
            console.error('Erro ao excluir cliente:', err);
            setFormError('Erro ao excluir cliente. (Ele pode estar associado a uma venda).');
        }
    };

    // --- RENDERIZAÇÃO (JSX) ---
    if (loading) return <p>Carregando clientes...</p>;

    return (
        <div className="cliente-container"> {/* CSS específico */}

            {/* --- FORMULÁRIO DE ADICIONAR/EDITAR --- */}
            <div className="form-container">
                <h3>{editingId ? 'Editar Cliente' : 'Adicionar Novo Cliente'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <input
                            type="text"
                            name="nome"
                            placeholder="Nome do Cliente"
                            value={formData.nome}
                            onChange={handleFormChange}
                        />
                        <input
                            type="email"
                            name="email"
                            placeholder="E-mail (ex: nome@email.com)"
                            value={formData.email}
                            onChange={handleFormChange}
                        />
                    </div>
                    <div className="form-row">
                         <input
                            type="text"
                            name="telefone"
                            placeholder="Telefone (Opcional)"
                            value={formData.telefone}
                            onChange={handleFormChange}
                        />
                    </div>

                    {formError && <p className="error-message">{formError}</p>}

                    <div className="form-actions">
                        <button type="submit" className="btn-salvar">
                            {editingId ? 'Salvar Alterações' : 'Adicionar Cliente'}
                        </button>
                        {editingId && (
                            <button type="button" onClick={handleCancelEdit} className="btn-cancelar">
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>
            </div>
            
            <hr className="divider" />

            {/* --- LISTAGEM E BUSCA --- */}
            <h3>Lista de Clientes</h3>
            <input
                type="text"
                placeholder="Buscar por nome..."
                className="search-bar"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />

            {error && <p className="error-message">{error}</p>}

            <table>
                <thead>
                    <tr>
                        <th>ID</th>
                        <th>Nome</th>
                        <th>E-mail</th>
                        <th>Telefone</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {clientes.map(cliente => (
                        <tr key={cliente.id}>
                            <td>{cliente.id}</td>
                            <td>{cliente.nome}</td>
                            <td>{cliente.email}</td>
                            <td>{cliente.telefone}</td>
                            <td>
                                <button 
                                    onClick={() => handleEditClick(cliente)} 
                                    className="btn-editar">
                                    Editar
                                </button>
                                <button 
                                    onClick={() => handleDelete(cliente.id)} 
                                    className="btn-excluir">
                                    Excluir
                                </button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export default ClientePage;