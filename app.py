
from flask import Flask, request, jsonify, send_from_directory
from urllib.parse import urlparse
import re

app = Flask(__name__)

@app.route("/")
def home():
    return send_from_directory(".", "index.html")


@app.route("/style.css")
def css():
    return send_from_directory(".", "style.css")


@app.route("/script.js")
def javascript():
    return send_from_directory(".", "script.js")


@app.route("/scan", methods=["POST"])
def scan_url():

    data = request.get_json(silent=True) or {}
    url = data.get("url", "").strip()

    if not url or len(url) > 2048:
        return jsonify({
            "error": "Please enter a valid URL."
        }), 400

    if not re.match(r"^https?://", url, re.I):
        url = "https://" + url

    try:
        parsed = urlparse(url)
        hostname = parsed.hostname

        if parsed.scheme not in ("http", "https") or not hostname:
            raise ValueError()

    except ValueError:
        return jsonify({
            "error": "Invalid URL. Please check and try again."
        }), 400

    reasons = []
    # Check suspicious keywords
    suspicious_words = [
        "login", "verify", "password",
        "update-account", "banking",
        "signin", "confirm"
    ]

    url_lower = url.lower()

    for word in suspicious_words:
        if word in url_lower:
            reasons.append(
                f"Suspicious keyword found: {word}"
            )

    # Check URL shorteners
    shorteners = [
        "bit.ly",
        "tinyurl.com",
        "t.co",
        "is.gd",
        "shorturl.at"
    ]

    if hostname.lower() in shorteners:
        reasons.append("URL shortener detected")

    # Check unusually long URLs
    if len(url) > 100:
        reasons.append("Unusually long URL")
        
    if parsed.scheme != "https":
        reasons.append("HTTPS is not used")

    if "@" in parsed.netloc:
        reasons.append("URL contains an @ symbol")

    if "-" in hostname:
        reasons.append("Hyphen found in domain")

    if len(hostname.split(".")) > 4:
        reasons.append("Unusually many subdomains")

    if re.fullmatch(r"\d+\.\d+\.\d+\.\d+", hostname):
        reasons.append("IP address used instead of domain")

    if reasons:
        result = "Potentially Suspicious"
    else:
        result = "No Obvious Warning Detected"

    return jsonify({
        "result": result,
        "reasons": reasons,
        "message": "This is a basic rule-based check, not an AI prediction."
    })


if __name__ == "__main__":
    app.run(debug=True)
