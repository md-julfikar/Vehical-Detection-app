# import os
# from pathlib import Path
# from ultralytics import YOLO
# import cv2
# import base64
# import asyncio
# import json
# from channels.generic.websocket import AsyncWebsocketConsumer
# import torch
# import numpy as np
# from collections import defaultdict

# CORE_DIR = Path(__file__).resolve().parent

# class VideoStreamConsumer(AsyncWebsocketConsumer):
#     async def connect(self):
#         self.video_id = self.scope['url_route']['kwargs']['video_id']
#         self.device = "cuda" if torch.cuda.is_available() else "cpu"
#         model_path = os.path.join(CORE_DIR, "yolo11l.pt")
#         try:
#             print(f"Attempting to load model from: {model_path} at {self.device}")
#             self.model = YOLO(model_path).to(self.device)
#             print("Model loaded successfully")
#         except Exception as e:
#             error_msg = f"Failed to load model: {str(e)}"
#             print(error_msg)
#             await self.send(text_data=json.dumps({'error': error_msg}))
#             await self.close()
#             return
#         self.vehicle_ids = set()
#         self.crossed_ids = set()
#         self.class_counts = defaultdict(int)
#         self.class_list = self.model.names
#         self.fps = 24
#         self.line_y_red = None
#         await self.accept()
#         print("WebSocket connection accepted")

#     async def disconnect(self, close_code):
#         print(f"WebSocket disconnected with code: {close_code}")

#     async def receive(self, text_data=None, bytes_data=None):
#         if text_data:
#             try:
#                 data = json.loads(text_data)
#                 self.fps = data.get('fps', self.fps)
#                 print(f"Received FPS: {self.fps}")
#             except json.JSONDecodeError as e:
#                 print(f"JSON decode error: {e}")
#                 await self.send(text_data=json.dumps({'error': 'Invalid JSON data'}))
#             return

#         if bytes_data:
#             if not isinstance(bytes_data, (bytes, bytearray)):
#                 print(f"Invalid bytes_data type: {type(bytes_data)}")
#                 await self.send(text_data=json.dumps({'error': 'Invalid frame data type'}))
#                 return

#             print(f"Received frame of size: {len(bytes_data)} bytes")
#             try:
#                 # Convert bytes to numpy array
#                 nparr = np.frombuffer(bytes_data, np.uint8)
#                 if nparr.size == 0:
#                     print("Empty frame data")
#                     await self.send(text_data=json.dumps({'error': 'Empty frame data'}))
#                     return

#                 # Decode frame
#                 frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
#                 if frame is None:
#                     print("Failed to decode frame")
#                     await self.send(text_data=json.dumps({'error': 'Failed to decode frame'}))
#                     return
#                 print("Frame decoded successfully")

#                 # Set line_y_red based on frame height
#                 if self.line_y_red is None:
#                     height = frame.shape[0]
#                     self.line_y_red = int(height * 0.498)

#                 # Run YOLO tracking
#                 results = self.model.track(
#                     frame,
#                     device=self.device,
#                     persist=True,
#                     classes=[5]  # bicycle, car, motorcycle, bus
#                 )
#                 print(f"Tracking results: {len(results[0].boxes)} objects detected")

#                 # Draw the red line
#                 width = frame.shape[1]
#                 cv2.line(frame, (0, self.line_y_red), (width, self.line_y_red), (0, 0, 255), 3)

#                 # Process detections
#                 if results[0].boxes.data is not None and results[0].boxes.id is not None:
#                     boxes = results[0].boxes.xyxy.cpu()
#                     track_ids = results[0].boxes.id.int().cpu().tolist()
#                     class_indices = results[0].boxes.cls.int().cpu().tolist()
#                     confidences = results[0].boxes.conf.cpu()

#                     for box, track_id, class_idx, conf in zip(boxes, track_ids, class_indices, confidences):
#                         x1, y1, x2, y2 = map(int, box)
#                         cx = (x1 + x2) // 2
#                         cy = (y1 + y2) // 2
#                         class_name = self.class_list[class_idx]

#                         # Draw annotations
#                         cv2.circle(frame, (cx, cy), 4, (0, 0, 255), -1)
#                         cv2.putText(frame, f"ID: {track_id} {class_name}", (x1, y1 - 10),
#                                     cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
#                         cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

#                         # Update vehicle_ids
#                         self.vehicle_ids.add(track_id)

#                         # Check if object crossed the red line
#                         if cy > self.line_y_red and track_id not in self.crossed_ids:
#                             self.crossed_ids.add(track_id)
#                             self.class_counts[class_name] += 1

#                 # Display class counts
#                 y_offset = 30
#                 for class_name, count in self.class_counts.items():
#                     cv2.putText(frame, f"{class_name}: {count}", (50, y_offset),
#                                 cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
#                     y_offset += 30

#                 # Encode frame as JPEG
#                 success, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
#                 if not success:
#                     print("Failed to encode frame")
#                     await self.send(text_data=json.dumps({'error': 'Failed to encode frame'}))
#                     return

#                 frame_b64 = base64.b64encode(buffer).decode('utf-8')

#                 # Send frame and counts
#                 await self.send(text_data=json.dumps({
#                     'frame': f'data:image/jpeg;base64,{frame_b64}',
#                     'vehicle_count': len(self.vehicle_ids),
#                     'class_counts': dict(self.class_counts)
#                 }))
#                 print(f"Sent frame with vehicle count: {len(self.vehicle_ids)}, class counts: {dict(self.class_counts)}")

#                 # Control frame rate
#                 await asyncio.sleep(max(0, 1 / self.fps))
#             except Exception as e:
#                 print(f"Error processing frame: {e}")
#                 await self.send(text_data=json.dumps({'error': f'Frame processing error: {str(e)}'}))



# # for live cam:

# class LiveStreamConsumer(AsyncWebsocketConsumer):
#     async def connect(self):
#         self.video_id = self.scope['url_route']['kwargs']['video_id']
#         self.device = "cuda" if torch.cuda.is_available() else "cpu"
#         model_path = os.path.join(CORE_DIR, "best_YOLOv11.pt")
#         try:
#             print(f"Attempting to load model from: {model_path} at {self.device}")
#             self.model = YOLO(model_path).to(self.device)
#             print("Model loaded successfully")
#         except Exception as e:
#             error_msg = f"Failed to load model: {str(e)}"
#             print(error_msg)
#             await self.send(text_data=json.dumps({'error': error_msg}))
#             await self.close()
#             return
#         self.vehicle_ids = set()
#         self.crossed_ids = set()
#         self.class_counts = defaultdict(int)
#         self.class_list = self.model.names
#         self.fps = 24
#         self.line_y_red = None
#         await self.accept()
#         print("WebSocket connection accepted")

#     async def disconnect(self, close_code):
#         print(f"WebSocket disconnected with code: {close_code}")

#     async def receive(self, text_data=None, bytes_data=None):
#         if text_data:
#             try:
#                 data = json.loads(text_data)
#                 self.fps = data.get('fps', self.fps)
#                 print(f"Received FPS: {self.fps}")
#             except json.JSONDecodeError as e:
#                 print(f"JSON decode error: {e}")
#                 await self.send(text_data=json.dumps({'error': 'Invalid JSON data'}))
#             return

#         if bytes_data:
#             if not isinstance(bytes_data, (bytes, bytearray)):
#                 print(f"Invalid bytes_data type: {type(bytes_data)}")
#                 await self.send(text_data=json.dumps({'error': 'Invalid frame data type'}))
#                 return

#             print(f"Received frame of size: {len(bytes_data)} bytes")
#             try:
#                 # Convert bytes to numpy array
#                 nparr = np.frombuffer(bytes_data, np.uint8)
#                 if nparr.size == 0:
#                     print("Empty frame data")
#                     await self.send(text_data=json.dumps({'error': 'Empty frame data'}))
#                     return

#                 # Decode frame
#                 frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
#                 if frame is None:
#                     print("Failed to decode frame")
#                     await self.send(text_data=json.dumps({'error': 'Failed to decode frame'}))
#                     return
#                 print("Frame decoded successfully")

#                 # Set line_y_red based on frame height
#                 if self.line_y_red is None:
#                     height = frame.shape[0]
#                     self.line_y_red = int(height * 0.498)

#                 # Run YOLO tracking
#                 results = self.model.track(
#                     frame,
#                     device=self.device,
#                     persist=True,
#                     classes=[1, 2, 3, 5]  
#                 )
#                 print(f"Tracking results: {len(results[0].boxes)} objects detected")

#                 # Draw the red line
#                 width = frame.shape[1]
#                 cv2.line(frame, (0, self.line_y_red), (width, self.line_y_red), (0, 0, 255), 3)

#                 # Process detections
#                 if results[0].boxes.data is not None and results[0].boxes.id is not None:
#                     boxes = results[0].boxes.xyxy.cpu()
#                     track_ids = results[0].boxes.id.int().cpu().tolist()
#                     class_indices = results[0].boxes.cls.int().cpu().tolist()
#                     confidences = results[0].boxes.conf.cpu()

#                     for box, track_id, class_idx, conf in zip(boxes, track_ids, class_indices, confidences):
#                         x1, y1, x2, y2 = map(int, box)
#                         cx = (x1 + x2) // 2
#                         cy = (y1 + y2) // 2
#                         class_name = self.class_list[class_idx]

#                         # Draw annotations
#                         cv2.circle(frame, (cx, cy), 4, (0, 0, 255), -1)
#                         cv2.putText(frame, f"ID: {track_id} {class_name}", (x1, y1 - 10),
#                                     cv2.FONT_HERSHEY_SIMPLEX, 0.6, (0, 255, 255), 2)
#                         cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 2)

#                         # Update vehicle_ids
#                         self.vehicle_ids.add(track_id)

#                         # Check if object crossed the red line
#                         if cy > self.line_y_red and track_id not in self.crossed_ids:
#                             self.crossed_ids.add(track_id)
#                             self.class_counts[class_name] += 1

#                 # Display class counts
#                 y_offset = 30
#                 for class_name, count in self.class_counts.items():
#                     cv2.putText(frame, f"{class_name}: {count}", (50, y_offset),
#                                 cv2.FONT_HERSHEY_SIMPLEX, 0.8, (0, 255, 0), 2)
#                     y_offset += 30

#                 # Encode frame as JPEG
#                 success, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
#                 if not success:
#                     print("Failed to encode frame")
#                     await self.send(text_data=json.dumps({'error': 'Failed to encode frame'}))
#                     return

#                 frame_b64 = base64.b64encode(buffer).decode('utf-8')

#                 # Send frame and counts
#                 await self.send(text_data=json.dumps({
#                     'frame': f'data:image/jpeg;base64,{frame_b64}',
#                     'vehicle_count': len(self.vehicle_ids),
#                     'class_counts': dict(self.class_counts)
#                 }))
#                 print(f"Sent frame with vehicle count: {len(self.vehicle_ids)}, class counts: {dict(self.class_counts)}")

#                 # Control frame rate
#                 await asyncio.sleep(max(0, 1 / self.fps))
#             except Exception as e:
#                 print(f"Error processing frame: {e}")
#                 await self.send(text_data=json.dumps({'error': f'Frame processing error: {str(e)}'}))

import os
from pathlib import Path
from ultralytics import YOLO
import cv2
import base64
import asyncio
import json
from channels.generic.websocket import AsyncWebsocketConsumer
import torch
import numpy as np
from collections import defaultdict

CORE_DIR = Path(__file__).resolve().parent

class VideoStreamConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.video_id = self.scope['url_route']['kwargs']['video_id']
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        model_path = os.path.join(CORE_DIR, "yolo11n.pt")  
        try:
            self.model = YOLO(model_path).to(self.device)
            self.model.to(dtype=torch.float16)  
            torch.backends.cudnn.benchmark = True  
        except Exception as e:
            await self.send(text_data=json.dumps({'error': f"Failed to load model: {str(e)}"}))
            await self.close()
            return
        self.vehicle_ids = set()
        self.crossed_ids = set()
        self.class_counts = defaultdict(int)
        self.class_list = self.model.names
        self.fps = 24
        # self.frame_size = (416, 234)  # Lower resolution for speed
        self.frame_size = (640, 480)
        self.frame_skip = 2  # Process every 2nd frame
        self.frame_counter = 0
        self.line_y_red = None
        self.line_width = None
        await self.accept()

    async def disconnect(self, close_code):
        pass

    async def receive(self, text_data=None, bytes_data=None):
        if text_data:
            try:
                data = json.loads(text_data)
                self.fps = min(data.get('fps', self.fps), 30)  # Cap FPS
            except json.JSONDecodeError:
                await self.send(text_data=json.dumps({'error': 'Invalid JSON data'}))
            return

        if bytes_data and isinstance(bytes_data, (bytes, bytearray)):
            self.frame_counter += 1
            if self.frame_counter % self.frame_skip != 0:
                return

            try:
                # Decode frame
                nparr = np.frombuffer(bytes_data, np.uint8)
                if nparr.size == 0:
                    await self.send(text_data=json.dumps({'error': 'Empty frame data'}))
                    return
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                if frame is None:
                    await self.send(text_data=json.dumps({'error': 'Failed to decode frame'}))
                    return

                # Resize frame
                frame = cv2.resize(frame, self.frame_size, interpolation=cv2.INTER_AREA)

                # Cache line coordinates
                if self.line_y_red is None:
                    self.line_y_red = int(self.frame_size[1] * 0.498)
                    self.line_width = self.frame_size[0]

                # YOLO tracking
                results = self.model.track(
                    frame,
                    device=self.device,
                    persist=True,
                    classes=[5],  
                    conf=0.8, 
                    iou=0.5,
                    imgsz=640  # Match resized frame
                )

                # Draw red line
                cv2.line(frame, (0, self.line_y_red), (self.line_width, self.line_y_red), (0, 0, 255), 1)

                # Process detections
                if results[0].boxes.data is not None and results[0].boxes.id is not None:
                    boxes = results[0].boxes.xyxy.cpu().numpy().astype(int)
                    track_ids = results[0].boxes.id.int().cpu().numpy()
                    class_indices = results[0].boxes.cls.int().cpu().numpy()

                    for box, track_id, class_idx in zip(boxes, track_ids, class_indices):
                        x1, y1, x2, y2 = box
                        cx = (x1 + x2) // 2
                        cy = (y1 + y2) // 2
                        class_name = self.class_list[class_idx]

                        # Minimal annotations
                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 1)
                        cv2.putText(frame, f"{class_name} {track_id}", (x1, y1 - 5),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 255), 1)

                        self.vehicle_ids.add(track_id)
                        if cy > self.line_y_red and track_id not in self.crossed_ids:
                            self.crossed_ids.add(track_id)
                            self.class_counts[class_name] += 1

                # Display counts
                y_offset = 20
                for class_name, count in self.class_counts.items():
                    cv2.putText(frame, f"{class_name}: {count}", (20, y_offset),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 1)
                    y_offset += 20

                # Encode frame
                success, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 70])
                if not success:
                    await self.send(text_data=json.dumps({'error': 'Failed to encode frame'}))
                    return

                frame_b64 = base64.b64encode(buffer).decode('utf-8')

                # Send frame and counts
                await self.send(text_data=json.dumps({
                    'frame': f'data:image/jpeg;base64,{frame_b64}',
                    'vehicle_count': len(self.vehicle_ids),
                    'class_counts': dict(self.class_counts)
                }))

                await asyncio.sleep(max(0, 1 / self.fps))
            except Exception as e:
                await self.send(text_data=json.dumps({'error': f'Frame processing error: {str(e)}'}))




import os
from pathlib import Path
from ultralytics import YOLO
import cv2
import base64
import asyncio
import json
from channels.generic.websocket import AsyncWebsocketConsumer
import torch
import numpy as np
from collections import defaultdict

CORE_DIR = Path(__file__).resolve().parent

class LiveStreamConsumer(AsyncWebsocketConsumer):
    async def connect(self):
        self.video_id = self.scope['url_route']['kwargs']['video_id']
        self.device = "cuda" if torch.cuda.is_available() else "cpu"
        model_path = os.path.join(CORE_DIR, "best_YOLOv11.pt")  
        try:
            self.model = YOLO(model_path).to(self.device)
            self.model.to(dtype=torch.float16)  # FP16 for Tensor Cores
            torch.backends.cudnn.benchmark = True  # Optimize CUDA kernels
        except Exception as e:
            await self.send(text_data=json.dumps({'error': f"Failed to load model: {str(e)}"}))
            await self.close()
            return
        self.vehicle_ids = set()
        self.crossed_ids = set()
        self.class_counts = defaultdict(int)
        self.class_list = self.model.names
        self.fps = 24
        self.frame_size = (416, 234)  # Lower resolution for speed
        self.frame_skip = 2  # Process every 2nd frame
        self.frame_counter = 0
        self.line_y_red = None
        self.line_width = None
        await self.accept()

    async def disconnect(self, close_code):
        pass

    async def receive(self, text_data=None, bytes_data=None):
        if text_data:
            try:
                data = json.loads(text_data)
                self.fps = min(data.get('fps', self.fps), 30)  # Cap FPS
            except json.JSONDecodeError:
                await self.send(text_data=json.dumps({'error': 'Invalid JSON data'}))
            return

        if bytes_data and isinstance(bytes_data, (bytes, bytearray)):
            self.frame_counter += 1
            if self.frame_counter % self.frame_skip != 0:
                return

            try:
                # Decode frame
                nparr = np.frombuffer(bytes_data, np.uint8)
                if nparr.size == 0:
                    await self.send(text_data=json.dumps({'error': 'Empty frame data'}))
                    return
                frame = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
                if frame is None:
                    await self.send(text_data=json.dumps({'error': 'Failed to decode frame'}))
                    return

                # Resize frame
                frame = cv2.resize(frame, self.frame_size, interpolation=cv2.INTER_AREA)

                # Cache line coordinates
                if self.line_y_red is None:
                    self.line_y_red = int(self.frame_size[1] * 0.498)
                    self.line_width = self.frame_size[0]

                # YOLO tracking
                results = self.model.track(
                    frame,
                    device=self.device,
                    persist=True,
                    classes=[1, 2, 3, 5],  # bicycle, car, motorcycle, bus
                    conf=0.6,  # Higher threshold to reduce detections
                    iou=0.5,
                    imgsz=416  # Match resized frame
                )

                # Draw red line
                cv2.line(frame, (0, self.line_y_red), (self.line_width, self.line_y_red), (0, 0, 255), 1)

                # Process detections
                if results[0].boxes.data is not None and results[0].boxes.id is not None:
                    boxes = results[0].boxes.xyxy.cpu().numpy().astype(int)
                    track_ids = results[0].boxes.id.int().cpu().numpy()
                    class_indices = results[0].boxes.cls.int().cpu().numpy()

                    for box, track_id, class_idx in zip(boxes, track_ids, class_indices):
                        x1, y1, x2, y2 = box
                        cx = (x1 + x2) // 2
                        cy = (y1 + y2) // 2
                        class_name = self.class_list[class_idx]

                        # Minimal annotations
                        cv2.rectangle(frame, (x1, y1), (x2, y2), (0, 255, 0), 1)
                        cv2.putText(frame, f"{class_name} {track_id}", (x1, y1 - 5),
                                    cv2.FONT_HERSHEY_SIMPLEX, 0.4, (0, 255, 255), 1)

                        self.vehicle_ids.add(track_id)
                        if cy > self.line_y_red and track_id not in self.crossed_ids:
                            self.crossed_ids.add(track_id)
                            self.class_counts[class_name] += 1

                # Display counts
                y_offset = 20
                for class_name, count in self.class_counts.items():
                    cv2.putText(frame, f"{class_name}: {count}", (20, y_offset),
                                cv2.FONT_HERSHEY_SIMPLEX, 0.5, (0, 255, 0), 1)
                    y_offset += 20

                # Encode frame
                success, buffer = cv2.imencode('.jpg', frame, [int(cv2.IMWRITE_JPEG_QUALITY), 70])
                if not success:
                    await self.send(text_data=json.dumps({'error': 'Failed to encode frame'}))
                    return

                frame_b64 = base64.b64encode(buffer).decode('utf-8')

                # Send frame and counts
                await self.send(text_data=json.dumps({
                    'frame': f'data:image/jpeg;base64,{frame_b64}',
                    'vehicle_count': len(self.vehicle_ids),
                    'class_counts': dict(self.class_counts)
                }))

                await asyncio.sleep(max(0, 1 / self.fps))
            except Exception as e:
                await self.send(text_data=json.dumps({'error': f'Frame processing error: {str(e)}'}))