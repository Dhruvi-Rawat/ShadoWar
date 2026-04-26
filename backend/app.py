import os
import sqlite3
from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import numpy as np
import warnings
import pickle
from datetime import datetime
warnings.filterwarnings('ignore')
from feature import FeatureExtraction



# Load the engine data from the current directory
engine_path = os.path.join(os.path.dirname(__file__), "engine_data.bin")
with open(engine_path, "rb") as file:
    engine = pickle.load(file)

app = Flask(__name__)
# Enable CORS so the Chrome Extension can make cross-origin requests
CORS(app)
@app.route("/api/threats")
def get_threats():
    return jsonify([
        {
            "url": "wallet-connect-eth.app",
            "type": "Phishing",
            "riskScore": 92,
            "timestamp": "2 mins ago"
        }
    ])

# Database Setup — use /tmp on Render (ephemeral but writable), local dir for dev
IS_PRODUCTION = os.environ.get("RENDER", False)
if IS_PRODUCTION:
    DB_PATH = "/tmp/telemetry.db"
else:
    DB_PATH = os.path.join(os.path.dirname(__file__), "telemetry.db")

def init_db():
    conn = sqlite3.connect(DB_PATH)
    c = conn.cursor()
    c.execute('''CREATE TABLE IF NOT EXISTS reports 
                 (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                  url TEXT NOT NULL, 
                  type TEXT NOT NULL, 
                  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP)''')
    conn.commit()
    conn.close()

init_db()

# ─── Health Check (Render uses this to verify the service is alive) ───
@app.route("/")
def health():
    return jsonify({
        "status": "online",
        "service": "SHADOWAR Heuristic Engine",
        "version": "1.0",
        "endpoints": ["/api/predict", "/api/report", "/admin"]
    }), 200

@app.route("/admin")
def admin():
    return render_template("admin.html")

@app.route("/api/admin/reports", methods=["GET"])
def get_reports():
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM reports ORDER BY timestamp DESC")
        rows = c.fetchall()
        reports = [dict(row) for row in rows]
        conn.close()
        return jsonify(reports), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/report", methods=["POST"])
def report():
    try:
        data = request.get_json()
        if not data or "url" not in data or "type" not in data:
            return jsonify({"error": "Invalid report data"}), 400
        
        url = data["url"]
        report_type = data["type"] # 'blacklist', 'whitelist', 'phishing_report'

        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute("INSERT INTO reports (url, type) VALUES (?, ?)", (url, report_type))
        conn.commit()
        conn.close()

        print(f"[*] Telemetry received: {report_type.upper()} for {url}")
        return jsonify({"status": "success", "message": "Report logged"}), 200
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        if not data or "url" not in data:
            return jsonify({"error": "No URL provided"}), 400

        url = data["url"]
        
        # Instantiate the feature extractor and extract the 30 features
        obj = FeatureExtraction(url)
        x = np.array(obj.getFeaturesList()).reshape(1, 30) 

        # 1 is safe, -1 is unsafe
        y_pred = engine.predict(x)[0]
        y_pro_unsafe = engine.predict_proba(x)[0, 0]
        y_pro_safe = engine.predict_proba(x)[0, 1]

        result = {
            "url": url,
            "prediction": "safe" if y_pred == 1 else "malicious",
            "confidence_safe": round(y_pro_safe, 2),
            "confidence_malicious": round(y_pro_unsafe, 2)
        }
        
        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    port = 5001
    print(f"[*] Shadowar Heuristic Engine starting on http://localhost:{port}/api/predict")
    app.run(debug=not IS_PRODUCTION, host="0.0.0.0", port=port)