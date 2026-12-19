import cv2
import numpy as np
from pathlib import Path


# Analyze image lighting
def analyze_lighting(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    brightness = float(np.mean(gray))

    if brightness < 60:
        return 4, "The photo is too dark."
    elif brightness > 210:
        return 5, "The photo is too bright."
    elif 90 <= brightness <= 180:
        return 10, "The photo has good overall brightness."
    else:
        return 7, "The lighting could be improved."


# Analyze image sharpness
def analyze_sharpness(image):
    gray = cv2.cvtColor(image, cv2.COLOR_BGR2GRAY)
    blur_score = cv2.Laplacian(gray, cv2.CV_64F).var()

    if blur_score < 50:
        return 3, "The photo appears blurry."
    elif blur_score < 100:
        return 6, "The photo could be sharper."
    else:
        return 10, "The photo appears clear and sharp."


# Analyze face visibility, framing and orientation
def analyze_face(image):

    model_path = (
        Path(__file__).resolve().parent
        / "models"
        / "face_detection_yunet_2023mar.onnx"
    )

    height, width = image.shape[:2]

    detector = cv2.FaceDetectorYN.create(
        str(model_path),
        "",
        (width, height),
        score_threshold=0.9,
        nms_threshold=0.3,
        top_k=5000
    )

    _, faces = detector.detect(image)

    face_count = 0 if faces is None else len(faces)

    print("Detected faces:", face_count)

    if face_count == 0:
        return 3, "A clear face could not be detected."

    if face_count > 1:
        return 5, "Multiple faces detected. Try using a solo photo."

    face = faces[0]

    x, y, w, h = face[:4]

    # Calculate face size relative to image
    face_ratio = (w * h) / (width * height)

    print("Face area ratio:", round(face_ratio, 3))

    if face_ratio < 0.025:
        return 5, "The face is too small in the photo. Try a closer portrait."

    if face_ratio < 0.06:
        return 7, "The face could be more prominent in the photo."

    # Facial landmarks
    right_eye = face[4:6]
    left_eye = face[6:8]
    nose = face[8:10]

    eye_distance = abs(left_eye[0] - right_eye[0])

    if eye_distance > 0:
        eye_center = (right_eye[0] + left_eye[0]) / 2

        nose_offset = abs(nose[0] - eye_center) / eye_distance

        if nose_offset > 0.40:
            return 8, "The face appears turned sideways. Try a front-facing portrait."

    return 10, "One face is detected with good framing."

# Analyze image resolution
def analyze_resolution(image):
    height, width = image.shape[:2]

    if min(width, height) < 300:
        return 3, "The image resolution is too low."

    elif min(width, height) < 600:
        return 7, "The image has moderate resolution."

    else:
        return 10, "The image has good resolution."

# Generate the final analysis report
def analyze_photo(image):

    lighting_score, lighting_reason = analyze_lighting(image)
    sharpness_score, sharpness_reason = analyze_sharpness(image)
    face_score, face_reason = analyze_face(image)
    resolution_score, resolution_reason = analyze_resolution(image)

    # Initial scoring weights
    final_score = round(
        lighting_score * 0.25 +
        sharpness_score * 0.25 +
        face_score * 0.30 +
        resolution_score * 0.20,
        1
    )
    if final_score >= 7 and face_score >= 8:
        verdict = "Meets profile photo quality criteria"
    else:
        verdict = "Not recommended as a primary profile photo"

    suggestions = []

    if lighting_score < 10:
        suggestions.append(
            "Use soft natural lighting and avoid harsh shadows."
        )

    if sharpness_score < 10:
        suggestions.append(
            "Keep the camera steady and focus before capturing."
        )

    if face_score < 10:
        suggestions.append(
            "Try a solo photo with your face clearly visible."
        )

    if resolution_score < 10:
        suggestions.append(
            "Upload a higher-resolution original photo."
        )

    if not suggestions:
        suggestions.append(
            "Maintain the current lighting, clarity and resolution."
        )

    return {
        "score": final_score,
        "verdict": verdict,
        "factors": {
            "Lighting": lighting_score,
            "Sharpness": sharpness_score,
            "Face Visibility": face_score,
            "Resolution": resolution_score
        },
        "reasons": [
            lighting_reason,
            sharpness_reason,
            face_reason,
            resolution_reason
        ],
        "suggestions": suggestions
    }