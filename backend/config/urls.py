from django.contrib import admin
from django.urls import path, include
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

@api_view(['GET'])
@permission_classes([AllowAny])
def api_status(request):
    return Response({'status': 'success', 'message': 'FinTrack backend is connected!', 'version': '0.1.0'})

urlpatterns = [path('admin/', admin.site.urls), path('api/status/', api_status), path('api/auth/', include('accounts.urls')), path('api/transactions/', include('transactions.urls'))]

urlpatterns += [path('api/planning/', include('planning.urls'))]
