# core/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
# Importe a view de login do DRF
from rest_framework.authtoken.views import obtain_auth_token
from . import views 

# ... (o router.register fica aqui) ...
router = DefaultRouter()
router.register(r'clientes', views.ClienteViewSet)
router.register(r'produtos', views.ProdutoViewSet)
router.register(r'vendas', views.VendaViewSet)


urlpatterns = [
    path('', include(router.urls)),
    path('registrar-venda/', views.RegistrarVendaView.as_view(), name='registrar-venda'),
    
    # ADICIONE ESTA LINHA:
    # Endpoint de Login: envia username/password, recebe Token
    path('login/', obtain_auth_token, name='api-login'),
]