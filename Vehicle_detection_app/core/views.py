from django.shortcuts import render
from rest_framework.views import APIView
from rest_framework.response import Response
from django.http import JsonResponse
from rest_framework.parsers import MultiPartParser, FormParser
from django.views.decorators.csrf import csrf_exempt
import uuid

class UploadVideoView(APIView):
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        video_file = request.FILES.get('video')
        if not video_file:
            return Response({'error': 'No video file provided'}, status=400)

        # Generate unique video ID
        video_id = str(uuid.uuid4())
        return Response({'video_id': video_id}, status=201)

def index(request):
    return render(request, 'index.html')


def features(request):
    return render(request, 'features.html')
@csrf_exempt
def start_camera(request):
    if request.method != 'POST':
        return JsonResponse({'error': 'Method not allowed'}, status=405)
    
    try:
        video_id = str(uuid.uuid4())
        return JsonResponse({'video_id': video_id})
    except Exception as e:
        return JsonResponse({'error': f'Failed to start camera session: {str(e)}'}, status=500)