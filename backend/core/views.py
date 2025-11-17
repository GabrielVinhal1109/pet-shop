# core/views.py

from rest_framework import viewsets, filters, status
from rest_framework.views import APIView
from rest_framework.response import Response
from django_filters.rest_framework import DjangoFilterBackend
from django.db import transaction

from .models import Cliente, Produto, Venda
from .serializers import ClienteSerializer, ProdutoSerializer, VendaSerializer

# --- 1. CRUDs com ModelViewSet ---

# 4️⃣ Cadastro de Cliente (CRUD)
class ClienteViewSet(viewsets.ModelViewSet):
    """
    API endpoint que permite aos clientes serem vistos ou editados.
    """
    queryset = Cliente.objects.all()
    serializer_class = ClienteSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter]
    search_fields = ['nome'] # Permite buscar ?search=nome_do_cliente

# 3️⃣ Cadastro de Produto (CRUD)
class ProdutoViewSet(viewsets.ModelViewSet):
    """
    API endpoint que permite aos produtos serem vistos ou editados.
    """
    queryset = Produto.objects.all()
    serializer_class = ProdutoSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ['nome'] # Permite buscar ?search=nome_do_produto
    ordering_fields = ['nome'] # Permite ordenar ?ordering=nome

# 5️⃣ CRUD Básico de Vendas (Histórico)
class VendaViewSet(viewsets.ModelViewSet):
    """
    API endpoint que permite às vendas serem vistas ou editadas.
    """
    queryset = Venda.objects.all()
    serializer_class = VendaSerializer


# --- 2. Lógica de Negócio Customizada ---

# 5️⃣ Gestão de Vendas (Lógica de Negócio)
class RegistrarVendaView(APIView):
    """
    Endpoint customizado para registrar uma nova venda,
    verificando o estoque e atualizando-o.
    """
    
    @transaction.atomic
    def post(self, request, *args, **kwargs):
        # 1. Pega os dados enviados pelo frontend (React)
        data = request.data
        produto_id = data.get('produto_id')
        cliente_id = data.get('cliente_id')
        quantidade_vendida = data.get('quantidade')

        # --- Validações Iniciais ---
        if not all([produto_id, cliente_id, quantidade_vendida]):
            return Response(
                {"erro": "produto_id, cliente_id e quantidade são obrigatórios."},
                status=status.HTTP_400_BAD_REQUEST
            )
        
        try:
            # Converte a quantidade para inteiro e valida
            quantidade_vendida = int(quantidade_vendida)
            if quantidade_vendida <= 0:
                 return Response(
                    {"erro": "A quantidade deve ser maior que zero."},
                    status=status.HTTP_400_BAD_REQUEST
                )
        except ValueError:
             return Response(
                {"erro": "A quantidade deve ser um número inteiro."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # --- Lógica de Negócio ---
        try:
            # 2. Busca os objetos no banco de dados
            produto = Produto.objects.get(id=produto_id)
            cliente = Cliente.objects.get(id=cliente_id)

            # 5️⃣ Verificação de Estoque
            if produto.quantidade_estoque < quantidade_vendida:
                # 5️⃣ Bloqueia a Venda
                return Response(
                    {"erro": f"Estoque insuficiente. Disponível: {produto.quantidade_estoque}"},
                    status=status.HTTP_400_BAD_REQUEST # 400 = Bad Request
                )

            # --- Sucesso! A Venda pode continuar ---

            # 5️⃣ Calcula o Valor Total
            valor_total_venda = produto.preco * quantidade_vendida

            # 5️⃣ Efetiva a Venda (Atualiza o estoque)
            produto.quantidade_estoque -= quantidade_vendida
            produto.save() # Salva o produto com a nova quantidade

            # 5️⃣ Registra a Venda no histórico
            nova_venda = Venda.objects.create(
                cliente=cliente,
                produto=produto,
                quantidade=quantidade_vendida,
                valor_total=valor_total_venda
            )

            # 5️⃣ Exibe o Resumo da Venda
            serializer = VendaSerializer(nova_venda)
            
            resposta_sucesso = {
                "mensagem": "Venda registrada com sucesso!",
                "venda": serializer.data,
                "estoque_atualizado": produto.quantidade_estoque
            }
            return Response(resposta_sucesso, status=status.HTTP_201_CREATED)

        except Produto.DoesNotExist:
            return Response({"erro": "Produto não encontrado."}, status=status.HTTP_404_NOT_FOUND)
        except Cliente.DoesNotExist:
            return Response({"erro": "Cliente não encontrado."}, status=status.HTTP_404_NOT_FOUND)
        except Exception as e:
            return Response({"erro": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)