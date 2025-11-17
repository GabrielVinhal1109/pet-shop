# core/models.py

from django.db import models
# Importa validadores para garantir os valores mínimos
from django.core.validators import MinValueValidator

# 1. Modelo de Cliente
class Cliente(models.Model):
    nome = models.CharField(max_length=255, null=False, blank=False) # Não pode ser vazio
    telefone = models.CharField(max_length=20, blank=True) # Telefone é opcional
    
    # EmailField já faz uma validação de formato de e-mail.
    # unique=True garante que não teremos dois clientes com o mesmo email.
    email = models.EmailField(unique=True, null=False, blank=False)

    def __str__(self):
        """Retorna o nome do cliente na interface de admin."""
        return self.nome

# 2. Modelo de Produto
class Produto(models.Model):
    nome = models.CharField(max_length=255, null=False, blank=False) # Não pode ser vazio
    categoria = models.CharField(max_length=100, blank=True)
    
    # DecimalField é ideal para dinheiro, evitando problemas de arredondamento.
    # Validação: Preço deve ser maior que zero (0.01)
    preco = models.DecimalField(
        max_digits=10, 
        decimal_places=2, 
        validators=[MinValueValidator(0.01)]
    )
    
    # Validação: Quantidade deve ser 0 ou mais
    quantidade_estoque = models.IntegerField(
        validators=[MinValueValidator(0)], 
        default=0
    )

    def __str__(self):
        """Retorna o nome do produto na interface de admin."""
        return self.nome

# 3. Modelo de Venda
class Venda(models.Model):
    # on_delete=models.SET_NULL: Se o cliente for deletado, o campo 'cliente' na venda
    # fica NULO, mas a venda é mantida no histórico.
    cliente = models.ForeignKey(Cliente, on_delete=models.SET_NULL, null=True, blank=True)
    
    # on_delete=models.PROTECT: Impede que um produto seja deletado
    # se ele estiver associado a qualquer venda. Isso protege o histórico.
    produto = models.ForeignKey(Produto, on_delete=models.PROTECT)
    
    # Validação: A quantidade vendida deve ser pelo menos 1
    quantidade = models.IntegerField(validators=[MinValueValidator(1)])
    
    # data_venda é registrada automaticamente quando a venda é criada
    data_venda = models.DateTimeField(auto_now_add=True)
    
    # Este campo será calculado pela nossa API antes de salvar
    valor_total = models.DecimalField(max_digits=10, decimal_places=2)

    def __str__(self):
        # Formata a data para exibição no admin
        data_formatada = self.data_venda.strftime('%d/%m/%Y %H:%M')
        return f"Venda de {self.produto.nome} para {self.cliente.nome} em {data_formatada}"