# core/serializers.py

from rest_framework import serializers
from .models import Cliente, Produto, Venda

class ClienteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Cliente
        fields = '__all__' # '__all__' significa "inclua todos os campos do modelo"

    # 4️⃣ Validação de E-mail (CRUD Cliente)
    # Adicionamos a validação específica que você pediu: deve conter @ e .
    def validate_email(self, value):
        if '@' not in value or '.' not in value:
            raise serializers.ValidationError("O e-mail deve conter '@' e '.' para ser considerado válido.")
        return value

class ProdutoSerializer(serializers.ModelSerializer):
    class Meta:
        model = Produto
        fields = '__all__'
    
    # 3️⃣ Validações do Produto (CRUD Produto)
    # Não precisamos escrever as validações de 'nome', 'preco' e 'quantidade' aqui,
    # porque já as definimos no 'models.py' (com MinValueValidator, null=False, etc).
    # O ModelSerializer do DRF é inteligente e as aplica automaticamente!

class VendaSerializer(serializers.ModelSerializer):
    # Usamos 'PrimaryKeyRelatedField' para aceitar apenas o ID do cliente/produto
    # ao criar uma nova venda, o que é mais simples para a API.
    cliente = serializers.PrimaryKeyRelatedField(queryset=Cliente.objects.all())
    produto = serializers.PrimaryKeyRelatedField(queryset=Produto.objects.all())

    class Meta:
        model = Venda
        # Excluímos 'valor_total' daqui, pois ele será calculado na View,
        # e não enviado pelo usuário.
        fields = ['id', 'cliente', 'produto', 'quantidade', 'data_venda']
        
        # 'data_venda' será 'read_only' pois é definida automaticamente
        read_only_fields = ['data_venda']