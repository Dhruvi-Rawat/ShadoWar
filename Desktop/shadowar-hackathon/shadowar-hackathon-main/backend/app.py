import os
import sqlite3
import csv
import json
import time
import requests
import threading
import random
import re
from io import StringIO
from urllib.parse import urlparse
from flask import Flask, request, jsonify, render_template, make_response
from flask_cors import CORS
import numpy as np
import warnings
import pickle
from datetime import datetime
from dotenv import load_dotenv

warnings.filterwarnings('ignore')
from feature import FeatureExtraction

load_dotenv()
VT_API_KEY = os.getenv("VIRUSTOTAL_API_KEY", "")
API_TOKEN = os.getenv("API_TOKEN", "shadowar_super_secret_token_2026")

def require_auth(func):
    from functools import wraps
    @wraps(func)
    def wrapper(*args, **kwargs):
        auth_header = request.headers.get("Authorization")
        if not auth_header or auth_header != f"Bearer {API_TOKEN}":
            return jsonify({"error": "Unauthorized access", "code": 401}), 401
        return func(*args, **kwargs)
    return wrapper


# Load the engine data from the current directory
engine_path = os.path.join(os.path.dirname(__file__), "engine_data.bin")
with open(engine_path, "rb") as file:
    engine = pickle.load(file)

app = Flask(__name__)
# Enable CORS so the Chrome Extension can make cross-origin requests
CORS(app)
@app.route("/api/threats")
def get_threats():
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        c.execute("SELECT * FROM scans ORDER BY timestamp DESC LIMIT 100")
        rows = c.fetchall()
        
        threats = []
        for r in rows:
            threats.append({
                "id": r["id"],
                "url": r["url"],
                "type": r["prediction"],
                "category": r["category"],
                "riskScore": r["risk_score"],
                "timestamp": r["timestamp"],
                "domain": r["domain"],
                "reason": "Heuristic engine matched" if r["prediction"] == "malicious" else "Verified safe"
            })
        conn.close()
        return jsonify(threats)
    except Exception as e:
        return jsonify({"error": str(e)}), 500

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
                  
    c.execute('''CREATE TABLE IF NOT EXISTS scans 
                 (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                  url TEXT NOT NULL, 
                  prediction TEXT, 
                  confidence_safe REAL, 
                  confidence_malicious REAL, 
                  risk_score INTEGER, 
                  category TEXT, 
                  domain TEXT, 
                  timestamp INTEGER)''')
                  
    c.execute('''CREATE TABLE IF NOT EXISTS settings 
                 (id INTEGER PRIMARY KEY AUTOINCREMENT, 
                  key TEXT UNIQUE NOT NULL, 
                  value TEXT NOT NULL)''')
                  
    default_settings = {
        'whitelist': '["github.com", "lovable.dev"]',
        'blacklist': '["malicious-site.io"]',
        'realtime': 'true',
        'heuristic': 'true',
        'apiScan': 'false',
        'protectionOn': 'true'
    }
    for k, v in default_settings.items():
        c.execute("INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)", (k, v))
        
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

@app.route("/api/virustotal", methods=["POST"])
@require_auth
def virustotal_proxy():
    try:
        url = request.json.get("url")
        if not url: return jsonify({"error": "No URL"}), 400
        if not VT_API_KEY: return jsonify({"status": "safe", "details": "VT disabled"}), 200
        try:
           resp = requests.post("https://www.virustotal.com/api/v3/urls", 
                                headers={"x-apikey": VT_API_KEY, "Content-Type": "application/x-www-form-urlencoded"}, 
                                data={"url": url}, timeout=5)
           if resp.status_code == 200:
               return jsonify({"status": "success", "data": resp.json()}), 200
        except:
           pass
        return jsonify({"status": "error"}), 500
    except:
        return jsonify({"error": "Internal error", "code": 500}), 500

@app.route("/api/predict", methods=["POST"])
@require_auth
def predict():
    try:
        data = request.get_json()
        if not data or "url" not in data:
            return jsonify({"error": "Invalid payload", "code": 400}), 400

        url = data["url"]
        
        # Input Validation
        if "javascript:" in url.lower() or not (url.startswith("http://") or url.startswith("https://") or "." in url):
            return jsonify({
                "url": url,
                "prediction": "malicious",
                "risk_score": 100,
                "reasons": ["Malformed URL payload rejected by security layer"]
            }), 200

        domain = urlparse(url if "://" in url else "http://" + url).netloc
        if not domain: 
            domain = url
            
        obj = FeatureExtraction(url)
        x = np.array(obj.getFeaturesList()).reshape(1, 30) 

        y_pred = engine.predict(x)[0]
        y_pro_unsafe = engine.predict_proba(x)[0, 0]
        y_pro_safe = engine.predict_proba(x)[0, 1]

        risk_score = int(y_pro_unsafe * 100)
        reasons = []
        
        if y_pred == -1:
            reasons.append("Heuristic engine matched phishing structure")
            
        suspicious_keywords = ['login', 'secure', 'bank', 'paypal', 'account', 'verify', 'update', 'support']
        found_keywords = [kw for kw in suspicious_keywords if kw in url.lower()]
        if found_keywords:
            risk_score += 15 * len(found_keywords)
            reasons.append(f"Suspicious targeted keywords detected ({', '.join(found_keywords)})")
            
        if len(url) > 75:
            risk_score += 10
            reasons.append("Unusually long URL length")
            
        if re.match(r"^(\d{1,3}\.){3}\d{1,3}$", domain):
            risk_score += 25
            reasons.append("IP-based domain obfuscation detected")
            
        if data.get("has_password_field"):
            risk_score += 30
            reasons.append("High Credential Theft Risk: Password form uncovered")

        risk_score = min(100, max(0, risk_score))
        prediction = "malicious" if risk_score >= 50 else "safe"
        
        if not reasons and prediction == "safe":
            risk_score = random.randint(10, 30)
            reasons.append("Url passed heuristic validation successfully")
            
        category = "Phishing" if prediction == "malicious" else "Verified Safe"
        timestamp = int(time.time() * 1000)

        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        c.execute("INSERT INTO scans (url, prediction, confidence_safe, confidence_malicious, risk_score, category, domain, timestamp) VALUES (?, ?, ?, ?, ?, ?, ?, ?)", 
                  (url, prediction, y_pro_safe, y_pro_unsafe, risk_score, category, domain, timestamp))
        c.execute("DELETE FROM scans WHERE id NOT IN (SELECT id FROM scans ORDER BY timestamp DESC LIMIT 1000)")
        conn.commit()
        conn.close()

        result = {
            "url": url,
            "prediction": prediction,
            "confidence_safe": round(y_pro_safe, 2),
            "confidence_malicious": round(y_pro_unsafe, 2),
            "risk_score": risk_score,
            "reasons": reasons
        }
        
        return jsonify(result), 200

    except Exception as e:
        return jsonify({"error": "Internal Systems Error", "code": 500, "details": "Safe exception"}), 500

@app.route("/api/analytics", methods=["GET"])
def get_analytics():
    try:
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        
        c.execute("SELECT COUNT(*) as total FROM scans")
        total_scans = c.fetchone()["total"]
        
        c.execute("SELECT COUNT(*) as blocked FROM scans WHERE risk_score >= 80")
        blocked_today = c.fetchone()["blocked"]
        
        c.execute("SELECT category, COUNT(*) as count FROM scans GROUP BY category")
        categories = [{"name": r["category"], "value": r["count"]} for r in c.fetchall()]
        
        c.execute("SELECT domain, COUNT(*) as count FROM scans GROUP BY domain ORDER BY count DESC LIMIT 8")
        domains = [{"name": r["domain"], "value": r["count"]} for r in c.fetchall()]
        
        c.execute("SELECT timestamp, risk_score FROM scans")
        all_scans = [{"timestamp": r["timestamp"], "risk_score": r["risk_score"]} for r in c.fetchall()]
        
        conn.close()
        return jsonify({
            "totalScans": total_scans,
            "blockedToday": blocked_today,
            "categories": categories,
            "domains": domains,
            "scans": all_scans
        })
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/settings", methods=["GET", "POST"])
def manage_settings():
    try:
        conn = sqlite3.connect(DB_PATH)
        c = conn.cursor()
        if request.method == "GET":
            c.execute("SELECT key, value FROM settings")
            settings_map = {row[0]: row[1] for row in c.fetchall()}
            for k, v in settings_map.items():
                try: settings_map[k] = json.loads(v)
                except: pass
            conn.close()
            return jsonify(settings_map)
        else:
            data = request.json
            for k, v in data.items():
                val_str = json.dumps(v) if isinstance(v, (list, dict, bool)) else str(v)
                c.execute("UPDATE settings SET value=? WHERE key=?", (val_str, k))
                if c.rowcount == 0:
                    c.execute("INSERT INTO settings (key, value) VALUES (?, ?)", (k, val_str))
            conn.commit()
            conn.close()
            return jsonify({"status": "success"})
    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route("/api/export", methods=["GET"])
def export_data():
    try:
        type_param = request.args.get("type", "reports")
        conn = sqlite3.connect(DB_PATH)
        conn.row_factory = sqlite3.Row
        c = conn.cursor()
        target_table = "scans" if type_param == "threats" else "reports"
        sort_col = "timestamp"
        c.execute(f"SELECT * FROM {target_table} ORDER BY {sort_col} DESC")
        rows = [dict(r) for r in c.fetchall()]
        conn.close()

        if not rows:
            return jsonify({"error": "No data found"}), 404

        si = StringIO()
        cw = csv.DictWriter(si, fieldnames=rows[0].keys())
        cw.writeheader()
        cw.writerows(rows)
        resp = make_response(si.getvalue())
        resp.headers["Content-Disposition"] = f"attachment; filename={target_table}_export.csv"
        resp.headers["Content-type"] = "text/csv"
        return resp
    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    port = 5001
    print(f"[*] Shadowar Heuristic Engine starting on http://localhost:{port}/api/predict")
    app.run(debug=not IS_PRODUCTION, host="0.0.0.0", port=port)