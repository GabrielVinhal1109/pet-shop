// src/pages/ProdutoPage.jsx

import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ProdutoPage.css'; // Nosso CSS atual

// Estado inicial para o formulário (para limparmos ele facilmente)
const formInicial = {
    nome: '',
    categoria: '',
    preco: '',
    quantidade_estoque: '',
};

function ProdutoPage() {
    const [produtos, setProdutos] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [searchTerm, setSearchTerm] = useState('');
    
    // --- NOVOS ESTADOS PARA O FORMULÁRIO ---
    const [formData, setFormData] = useState(formInicial);
    const [editingId, setEditingId] = useState(null); // Guarda o ID do produto que estamos editando
    const [formError, setFormError] = useState('');
    
    const navigate = useNavigate();
    const token = localStorage.getItem('authToken');

    // --- FUNÇÃO DE BUSCAR (READ) ---
    // (A mesma que tínhamos, mas agora é 'async/await' e separada)
    const fetchProdutos = async () => {
        if (!token) {
            navigate('/login');
            return;
        }
        setLoading(true);
        try {
            const response = await axios.get(
                `http://localhost:8000/api/produtos/?search=${searchTerm}`, 
                {
                    headers: { 'Authorization': `Token ${token}` }
                }
            );
            setProdutos(response.data);
            setError('');
        } catch (err) {
            console.error("Erro ao buscar produtos:", err);
            setError('Falha ao carregar produtos.');
            if (err.response && err.response.status === 401) navigate('/login');
        } finally {
            setLoading(false);
        }
    };

    // useEffect para buscar produtos quando o componente carrega ou a busca muda
    useEffect(() => {
        fetchProdutos();
    }, [searchTerm, navigate, token]); // Dependências


    // --- NOVAS FUNÇÕES DO FORMULÁRIO ---

    // Atualiza o estado 'formData' conforme o usuário digita
    const handleFormChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    // Prepara o formulário para EDIÇÃO
    const handleEditClick = (produto) => {
        setFormData(produto);   // Preenche o formulário com os dados do produto
        setEditingId(produto.id); // Define o ID de edição
        setFormError('');       // Limpa erros
        window.scrollTo(0, 0);  // Rola a página para o topo (onde o form está)
    };

    // Limpa o formulário e cancela o modo de edição
    const handleCancelEdit = () => {
        setFormData(formInicial);
        setEditingId(null);
        setFormError('');
    };

    // Função principal: CREATE (POST) ou UPDATE (PUT)
    const handleSubmit = async (e) => {
        e.preventDefault();
        setFormError('');

        // 3️⃣ Validações obrigatórias do Frontend
        if (!formData.nome) {
            setFormError('O nome do produto não pode ser vazio.');
            return;
        }
        if (parseFloat(formData.preco) <= 0) {
            setFormError('O preço deve ser maior que zero.');
            return;
        }
        if (parseInt(formData.quantidade_estoque) < 0) {
            setFormError('A quantidade não pode ser negativa.');
            return;
        }

        const config = {
            headers: { 'Authorization': `Token ${token}` }
        };

        try {
            if (editingId) {
                // --- ATUALIZAR (UPDATE / PUT) ---
                const response = await axios.put(
                    `http://localhost:8000/api/produtos/${editingId}/`, 
                    formData, 
                    config
                );
                // Atualiza a lista de produtos no state
                setProdutos(produtos.map(p => p.id === editingId ? response.data : p));
                alert('Produto atualizado com sucesso!');

            } else {
                // --- CRIAR (CREATE / POST) ---
                const response = await axios.post(
                    'http://localhost:8000/api/produtos/', 
                    formData, 
                    config
                );
                // Adiciona o novo produto na lista do state
                setProdutos([...produtos, response.data]);
                alert('Produto adicionado com sucesso!');
            }
            
            handleCancelEdit(); // Limpa o formulário após o sucesso

        } catch (err) {
            console.error('Erro ao salvar produto:', err.response?.data);
            setFormError('Erro ao salvar. Verifique os dados (ex: email já existe) ou tente novamente.');
        }
    };

    // --- NOVA FUNÇÃO DE DELETAR (DELETE) ---
    const handleDelete = async (idProduto) => {
        // Confirmação de segurança
        if (!window.confirm('Tem certeza que deseja excluir este produto?')) {
            return;
        }

        try {
            await axios.delete(
                `http://localhost:8000/api/produtos/${idProduto}/`,
                {
                    headers: { 'Authorization': `Token ${token}` }
                }
            );
            // Remove o produto da lista no state
            setProdutos(produtos.filter(p => p.id !== idProduto));
            alert('Produto excluído com sucesso!');

        } catch (err) {
            console.error('Erro ao excluir produto:', err);
            // 5️⃣ Tratamento de erro (ex: Venda atrelada ao produto)
            if (err.response && err.response.status === 400) {
                setFormError('Não é possível excluir este produto, pois ele está associado a uma ou mais vendas.');
            } else {
                setFormError('Erro ao excluir produto.');
            }
        }
    };


    // --- RENDERIZAÇÃO (JSX) ---

    if (loading) return <p>Carregando produtos...</p>;

    return (
        <div className="produto-container">

            {/* --- NOVO FORMULÁRIO DE ADICIONAR/EDITAR --- */}
            <div className="form-container">
                <h3>{editingId ? 'Editar Produto' : 'Adicionar Novo Produto'}</h3>
                <form onSubmit={handleSubmit}>
                    <div className="form-row">
                        <input
                            type="text"
                            name="nome"
                            placeholder="Nome do Produto"
                            value={formData.nome}
                            onChange={handleFormChange}
                        />
                        <input
                            type="text"
                            name="categoria"
                            placeholder="Categoria"
                            value={formData.categoria}
                            onChange={handleFormChange}
                        />
                    </div>
                    <div className="form-row">
                        <input
                            type="number"
                            name="preco"
                            placeholder="Preço (ex: 29.90)"
                            value={formData.preco}
                            onChange={handleFormChange}
                            step="0.01"
                        />
                        <input
                            type="number"
                            name="quantidade_estoque"
                            placeholder="Quantidade em Estoque"
                            value={formData.quantidade_estoque}
                            onChange={handleFormChange}
                        />
                    </div>

                    {formError && <p className="error-message">{formError}</p>}

                    <div className="form-actions">
                        <button type="submit" className="btn-salvar">
                            {editingId ? 'Salvar Alterações' : 'Adicionar Produto'}
                        </button>
                        {/* Mostra "Cancelar" apenas se estiver editando */}
                        {editingId && (
                            <button type="button" onClick={handleCancelEdit} className="btn-cancelar">
                                Cancelar
                            </button>
                        )}
                    </div>
                </form>
            </div>
            
            <hr className="divider" />

            {/* --- LISTAGEM E BUSCA (Já tínhamos) --- */}
            <h3>Lista de Produtos</h3>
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
                        <th>Categoria</th>
                        <th>Preço (R$)</th>
                        <th>Estoque (Qtd)</th>
                        <th>Ações</th>
                    </tr>
                </thead>
                <tbody>
                    {produtos.map(produto => (
                        <tr 
                            key={produto.id} 
                            className={produto.quantidade_estoque < 5 ? 'estoque-baixo' : ''}
                        >
                            <td>{produto.id}</td>
                            <td>
                                {produto.nome}
                                {produto.quantidade_estoque < 5 && ' ⚠️'}
                            </td>
                            <td>{produto.categoria}</td>
                            <td>{produto.preco}</td>
                            <td>{produto.quantidade_estoque}</td>
                            <td>
                                {/* --- BOTÕES COM AÇÕES --- */}
                                <button 
                                    onClick={() => handleEditClick(produto)} 
                                    className="btn-editar">
                                    Editar
                                </button>
                                <button 
                                    onClick={() => handleDelete(produto.id)} 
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

export default ProdutoPage;