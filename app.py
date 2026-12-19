from flask import Flask, render_template, request, jsonify
import cv2
import numpy as np
from PIL import Image, ImageOps
from io import BytesIO
from analyzer import analyze_photo

app = Flask(__name__)

# Upload limits
MAX_PHOTO_SIZE = 10 * 1024 * 1024
app.config["MAX_CONTENT_LENGTH"] = 32 * 1024 * 1024


# Home page
@app.route("/")
def home():
    return render_template("index.html")


# Common image validation and processing
def process_photo(file):

    if not file or file.filename == "":
        raise ValueError("No photo selected.")

    file_data = file.read(MAX_PHOTO_SIZE + 1)

    if len(file_data) > MAX_PHOTO_SIZE:
        raise ValueError("Each photo must be 10 MB or smaller.")

    with Image.open(BytesIO(file_data)) as photo:

        if photo.format not in ["JPEG", "PNG", "WEBP"]:
            raise ValueError(
                "Please upload a JPG, PNG or WEBP image."
            )

        if photo.width * photo.height > 25000000:
            raise ValueError("Image dimensions are too large.")

        # Correct image orientation
        photo = ImageOps.exif_transpose(photo)

        # Convert image into RGB format
        photo = photo.convert("RGB")

        # Convert RGB to OpenCV BGR format
        image = cv2.cvtColor(
            np.array(photo),
            cv2.COLOR_RGB2BGR
        )

    return analyze_photo(image)


# Single photo analysis API
@app.route("/analyze", methods=["POST"])
def analyze():

    if "photo" not in request.files:
        return jsonify({
            "error": "Please upload a photo."
        }), 400

    try:

        result = process_photo(request.files["photo"])

        return jsonify(result)

    except ValueError as error:

        return jsonify({"error": str(error)}), 400

    except Exception:

        app.logger.exception("Image analysis failed")

        return jsonify({
            "error": "Unable to analyze this photo. Please try another photo."
        }), 400


# Three-photo comparison API
@app.route("/compare", methods=["POST"])
def compare():

    files = request.files.getlist("photos")

    if len(files) != 3:
        return jsonify({
            "error": "Please upload exactly three photos."
        }), 400

    reports = []

    for index, file in enumerate(files):

        try:

            result = process_photo(file)

            reports.append({
                "photo_number": index + 1,
                "filename": file.filename,
                **result
            })

        except ValueError as error:

            return jsonify({
                "error": f"Photo {index + 1}: {error}"
            }), 400

        except Exception:

            app.logger.exception("Photo comparison failed")

            return jsonify({
                "error": f"Unable to analyze photo {index + 1}."
            }), 400

    # Sort photos by overall score
    ranked_reports = sorted(
        reports,
        key=lambda report: report["score"],
        reverse=True
    )

    # Select only eligible profile photos
    eligible_photos = [
        report for report in ranked_reports
        if report["verdict"] ==
        "Meets profile photo quality criteria"
    ]

    best_photo = (
        eligible_photos[0]
        if eligible_photos
        else None
    )

    if best_photo:

        recommendation = (
            f"Photo {best_photo['photo_number']} is "
            "recommended as your primary profile photo."
        )

    else:

        recommendation = (
            "None of the uploaded photos meet the "
            "primary profile photo quality criteria. "
            "Try uploading clearer solo portraits."
        )

    return jsonify({
        "reports": reports,
        "ranked_reports": ranked_reports,
        "best_photo": best_photo,
        "recommendation": recommendation
    })


# Handle large file uploads
@app.errorhandler(413)
def file_too_large(error):

    return jsonify({
        "error": "Upload is too large. Each photo must be 10 MB or smaller."
    }), 413


# Run the Flask application
if __name__ == "__main__":
    app.run(debug=False)