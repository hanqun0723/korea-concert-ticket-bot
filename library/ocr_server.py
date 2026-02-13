import base64
import re
import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import cv2
import ddddocr

# --- Initialization ---
# Initialize ddddocr
print("Initializing ddddocr...")
dddocr_reader = ddddocr.DdddOcr(show_ad=False)

app = Flask(__name__)
CORS(app, origins=['http://localhost:1057', 'https://tkglobal.melon.com'])

def preprocess_image_unified(image_bytes):
    image_np = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(image_np, cv2.IMREAD_UNCHANGED)
    if img is None: return None
    if len(img.shape) > 2 and img.shape[2] == 4:
        background = np.full((img.shape[0], img.shape[1], 3), (255, 255, 255), dtype=np.uint8)
        alpha = img[:, :, 3]
        bgr = img[:, :, :3]
        alpha_mask = cv2.cvtColor(alpha, cv2.COLOR_GRAY2BGR).astype(np.float32) / 255.0
        foreground = cv2.multiply(alpha_mask, bgr.astype(np.float32))
        bg = cv2.multiply(1.0 - alpha_mask, background.astype(np.float32))
        img = cv2.add(foreground, bg).astype(np.uint8)
    gray_img = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    binary_img = cv2.adaptiveThreshold(
        gray_img, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
        cv2.THRESH_BINARY_INV, 11, 2
    )
    final_img = cv2.bitwise_not(binary_img)
    # cv2.imwrite(f"./preprocess_img.png", final_img)
    return final_img

# ==============================================================================
#      FLASK API ENDPOINT
# ==============================================================================
@app.route('/solve_captcha', methods=['POST'])
def solve_captcha():
    try:

        data = request.get_json()
        if not data or 'image_data' not in data:
            return jsonify({'error': 'Missing or invalid image_data in JSON payload'}), 400

        base64_string = data['image_data']
        if "," in base64_string: _, encoded = base64_string.split(",", 1)
        else: encoded = base64_string

        image_bytes = base64.b64decode(encoded)
        processed_image = preprocess_image_unified(image_bytes)

        if processed_image is None:
            return jsonify({'error': 'Failed to process image'}), 500

        try:
            _, png_bytes = cv2.imencode('.png', processed_image)
            ddd_result = dddocr_reader.classification(png_bytes.tobytes())
            print(f"Raw ddddocr Result: {ddd_result}")
        except Exception as e:
            print(f"ddddocr failed: {e}")

        print(f"Final Solved Text: {ddd_result}")
        return jsonify({'text': ddd_result})

    except Exception as e:
        import traceback
        traceback.print_exc()
        return jsonify({'error': 'An internal server error occurred', 'message': str(e)}), 500

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=1057)