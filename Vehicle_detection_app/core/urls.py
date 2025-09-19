from django.urls import path
from . import views

urlpatterns = [
    path('api/upload/', views.UploadVideoView.as_view(), name='video-upload'),
    path('api/start-camera/', views.start_camera, name='start_camera'),
    path('', views.index, name='index'),
    path('features/',views.features, name="features")
]