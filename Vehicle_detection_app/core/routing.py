from django.urls import re_path
from . import consumers

websocket_urlpatterns = [
    re_path(r'ws/video/(?P<video_id>[^/]+)/$', consumers.VideoStreamConsumer.as_asgi()),
    re_path(r'ws/live/(?P<video_id>[^/]+)/$', consumers.LiveStreamConsumer.as_asgi()),
]