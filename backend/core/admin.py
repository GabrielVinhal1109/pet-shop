# core/admin.py

from django.contrib import admin
# 1. Importe seus modelos
from .models import Cliente, Produto, Venda

# 2. Registre os modelos para que apareçam na interface de admin
admin.site.register(Cliente)
admin.site.register(Produto)
admin.site.register(Venda)