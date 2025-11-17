// src/pages/VendaPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './VendaPage.css'; // Vamos criar este CSS

function VendaPage() {
    // Listas para os dropdowns
    const [clientes, setClientes] = useState([]);
    const [produtos, setProdutos] = useState([]);
    
    // Campos do formulário
    const [clienteId, setClienteId] = useState('');
    const [produtoId, setProdutoId] = useState('');
    const [quantidade, setQuantidade] = useState(1);
    const [dataVenda, setDataVenda] = useState(new Date().toISOString().split('T')[0]); // Padrão: hoje
    
    // Feedback para o usuário
    const [error, setError] = useState('');
    const [successSummary, setSuccessSummary] = useState(null); // Para o resumo
    
    const navigate = useNavigate();
    const token = localStorage.getItem('authToken');

    // Função para buscar dados iniciais (Clientes e Produtos)
    const fetchData = async () => {
        if (!token) {
            navigate('/login');
            return;
        }
        const config = {
            headers: { 'Authorization': `Token ${token}` }
        };
        
        try {
            // 1. Busca Clientes
            const resClientes = await axios.get('http://localhost:8000/api/clientes/', config);
            setClientes(resClientes.data);
            
            // 2. Busca Produtos (5️⃣ em ordem alfabética)
            const resProdutos = await axios.get('http://localhost:8000/api/produtos/?ordering=nome', config);
            setProdutos(resProdutos.data);

        } catch (err) {
            console.error("Erro ao buscar dados:", err);
            setError("Falha ao carregar clientes ou produtos. Tente recarregar.");
            if (err.response && err.response.status === 401) navigate('/login');
        }
    };

    // useEffect para buscar os dados quando a página carrega
    useEffect(() => {
        fetchData();
    }, [navigate, token]);

    // Função chamada ao enviar o formulário de venda
    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccessSummary(null);

        // Validação simples
        if (!clienteId || !produtoId || quantidade <= 0) {
            setError("Por favor, selecione um cliente, um produto e uma quantidade válida.");
            return;
        }

        try {
            // 5️⃣ Chama nosso endpoint customizado de lógica de negócio
            const response = await axios.post(
                'http://localhost:8000/api/registrar-venda/', 
                {
                    cliente_id: clienteId,
                    produto_id: produtoId,
                    quantidade: quantidade
                    // A data é definida pelo backend (auto_now_add)
                },
                {
                    headers: { 'Authorization': `Token ${token}` }
                }
            );

            // 5️⃣ Sucesso! Exibe o Resumo
            setSuccessSummary(response.data);
            
            // Limpa o formulário, exceto a data
            setClienteId('');
            setProdutoId('');
            setQuantidade(1);
            
            // IMPORTANTE: Atualiza a lista de produtos
            // para que o estoque (exibido no dropdown) seja atualizado
            fetchData();

        } catch (err) {
            // 5️⃣ Bloqueia a Venda (Erro pego do backend)
            console.error("Erro ao registrar venda:", err.response?.data);
            if (err.response && err.response.data && err.response.data.erro) {
                // Ex: "Estoque insuficiente. Disponível: 10"
                setError(err.response.data.erro); 
            } else {
                setError("Ocorreu um erro desconhecido ao registrar a venda.");
            }
        }
    };

    return (
        <div className="venda-container">
            <h3>Registrar Nova Venda</h3>

            <div className="form-container-venda">
                <form onSubmit={handleSubmit}>
                    
                    {/* 5️⃣ Selecionar Cliente */}
                    <div className="form-group">
                        <label htmlFor="cliente">Cliente:</label>
                        <select id="cliente" value={clienteId} onChange={e => setClienteId(e.target.value)} required>
                            <option value="">Selecione um Cliente</option>
                            {clientes.map(c => (
                                <option key={c.id} value={c.id}>{c.nome}</option>
                            ))}
                        </select>
                    </div>
                    
                    {/* 5️⃣ Selecionar Produto (em ordem alfabética) */}
                    <div className="form-group">
                        <label htmlFor="produto">Produto:</label>
                        <select id="produto" value={produtoId} onChange={e => setProdutoId(e.target.value)} required>
                            <option value="">Selecione um Produto</option>
                            {produtos.map(p => (
                                <option key={p.id} value={p.id}>
                                    {p.nome} (Estoque: {p.quantidade_estoque})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* 5️⃣ Quantidade e Data */}
                    <div className="form-group-row">
                        <div className="form-group">
                            <label htmlFor="quantidade">Quantidade:</label>
                            <input
                                type="number"
                                id="quantidade"
                                value={quantidade}
                                onChange={e => setQuantidade(e.target.value)}
                                min="1"
                                required
                            />
                        </div>
                        <div className="form-group">
                            <label htmlFor="dataVenda">Data da Venda:</label>
                            <input
                                type="date"
                                id="dataVenda"
                                value={dataVenda}
                                onChange={e => setDataVenda(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn-salvar">Confirmar Venda</button>
                </form>

                {/* 5️⃣ Exibição de Erro (Estoque) ou Resumo (Sucesso) */}
                {error && (
                    <div className="feedback-message error-message">
                        <h4>Falha na Venda</h4>
                        <p>{error}</p>
                    </div>
                )}
                
                {successSummary && (
                    <div className="feedback-message success-message">
                        <h4>{successSummary.mensagem}</h4>
                        <p><strong>Cliente:</strong> {clientes.find(c => c.id === successSummary.venda.cliente)?.nome}</p>
                        <p><strong>Produto:</strong> {produtos.find(p => p.id === successSummary.venda.produto)?.nome}</p>
                        <p><strong>Quantidade:</strong> {successSummary.venda.quantidade}</p>
                        <p><strong>Data:</strong> {new Date(successSummary.venda.data_venda).toLocaleString('pt-BR')}</p>
                        <p><strong>Estoque Atualizado:</strong> {successSummary.estoque_atualizado}</p>
                    </div>
                )}

            </div>
        </div>
    );
}

export default VendaPage;