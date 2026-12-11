import json
import joblib
import os
import pandas as pd
from flask import Flask, jsonify, request
from flask_cors import CORS

app = Flask(__name__)
CORS(app, origins=[
    "https://bankchurn-tau.vercel.app",
    "http://localhost:5173",
])  # autorise React (localhost:5173) à appeler l'API

model = joblib.load("model/model.joblib")
with open("model/defaults.json", encoding="utf-8") as f:
    DEFAULTS = json.load(f)
with open("model/stats.json", encoding="utf-8") as f:
    STATS = json.load(f)

CAT = ["Gender", "Education_Level", "Marital_Status", "Income_Category", "Card_Category"]
COLUMNS = list(DEFAULTS.keys())  # même ordre que l'entraînement (NUM puis CAT)


@app.get("/api/health")
def health():
    return jsonify(status="ok")


@app.get("/api/defaults")
def defaults():
    return jsonify(DEFAULTS)


@app.get("/api/stats")
def stats():
    return jsonify(STATS)


@app.post("/api/predict")
def predict():
    data = request.get_json(force=True) or {}
    row = dict(DEFAULTS)  # champs non saisis = valeurs par défaut
    for k, v in data.items():
        if k in row and v not in (None, ""):
            row[k] = v if k in CAT else float(v)

    X = pd.DataFrame([row], columns=COLUMNS)
    proba = float(model.predict_proba(X)[0, 1])
    pred = int(proba >= 0.5)
    niveau = "élevé" if proba >= 0.7 else "moyen" if proba >= 0.4 else "faible"

    return jsonify(
        probabilite=round(proba, 4),
        prediction=pred,
        libelle="Client à risque de départ" if pred else "Client susceptible de rester",
        niveau_risque=niveau,
    )

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))