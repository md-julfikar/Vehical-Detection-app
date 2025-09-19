from ultralytics import YOLO

model = YOLO(r"C:\Python\Vehicle_Detection\Vehicle_detection_app\core\yolo12n.pt")
results = model(r"C:\ict_reunion_portal\Screenshot (203).png")  # or any image
results[0].show()
