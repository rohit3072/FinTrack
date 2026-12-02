
from django.contrib import admin
from django.urls import path
from rest_framework.decorators import api_view
from rest_framework.response import Response


@api_view(['GET'])
def api_status(request):
    return Response({
        "status": "success",
        "message": "FinTrack backend is connected!",
        "version": "0.1.0"
    })


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/status/', api_status),
]
