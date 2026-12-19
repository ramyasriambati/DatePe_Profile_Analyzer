
# DatePe - Profile Photo Analyzer

A computer vision-based web application that evaluates profile photo quality and provides personalized suggestions to improve photographic presentation.

Developed as a technical assignment prototype for DatePe.

## Features

### Single Photo Analysis

- Drag-and-drop image upload
- Instant image preview
- Photo presentation score out of 10
- Lighting and brightness analysis
- Sharpness and blur detection
- Face detection and framing analysis using YuNet
- Image resolution assessment
- Personalized improvement suggestions
- Downloadable analysis report

### Bonus Feature - Photo Comparison

- Upload and compare three photos
- Individual photo quality scores
- Detailed quality breakdown
- Best profile photo recommendation based on quality criteria
- Visual highlighting of the recommended photo

## Technologies Used

- Python 3.12
- Flask
- OpenCV
- YuNet Face Detection Model
- NumPy
- Pillow
- HTML5
- CSS3
- JavaScript

## Scoring Methodology

The application uses a weighted scoring system to evaluate photo presentation.

| Quality Factor | Weight |
| --- | --- |
| Face Visibility and Framing | 30% |
| Lighting | 25% |
| Sharpness | 25% |
| Resolution | 20% |

The final recommendation considers both the overall score and face visibility criteria.

## Project Structure

```text
DatePe_Profile_Analyzer/
├── models/
│   └── face_detection_yunet_2023mar.onnx
├── static/
│   ├── script.js
│   └── style.css
├── templates/
│   └── index.html
├── analyzer.py
├── app.py
├── requirements.txt
├── .gitignore
└── README.md
```

## Installation and Setup

### 1. Create a virtual environment

```powershell
python -m venv venv
```

### 2. Install dependencies

```powershell
.\venv\Scripts\python.exe -m pip install -r requirements.txt
```

### 3. Face Detection Model

Ensure that the YuNet ONNX model is available inside the models directory.

Official model source:

https://github.com/opencv/opencv_zoo/tree/main/models/face_detection_yunet

### 4. Run the application

```powershell
.\venv\Scripts\python.exe app.py
```

### 5. Open in browser

http://127.0.0.1:5000

## Supported Image Formats

- JPG / JPEG
- PNG
- WEBP

Maximum photo size: 10 MB per image, subject to server request limits.

## Privacy and Responsible Analysis

- Images are processed by the application server.
- Uploaded photos are not intentionally stored by the application.
- The application evaluates photo quality, not physical attractiveness.
- The scoring system does not evaluate identity, personality or personal worth.

## Known Limitations

- Face detection may occasionally produce incorrect results.
- Artwork and AI-generated images cannot be reliably distinguished from photographs.
- Quality scores are based on predefined thresholds.
- Image authenticity, identity and safety are not verified.
- Scores do not guarantee dating success.

## Future Enhancements

- Advanced image content classification
- Improved face positioning and framing analysis
- Adaptive image quality assessment
- Enhanced photo composition analysis
- Cloud deployment

## Author

**Ambati Ramya Sri**

Developed as a DatePe technical assignment prototype.
