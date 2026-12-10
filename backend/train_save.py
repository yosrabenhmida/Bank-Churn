import json
import joblib
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import Pipeline
from sklearn.impute import SimpleImputer
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.metrics import f1_score, recall_score, precision_score, roc_auc_score, confusion_matrix
from xgboost import XGBClassifier

df = pd.read_csv("data/BankChurners.csv")
nb = [c for c in df.columns if c.startswith("Naive_Bayes")]
y = (df["Attrition_Flag"] == "Attrited Customer").astype(int)
X = df.drop(columns=["CLIENTNUM", "Attrition_Flag"] + nb)

CAT = ["Gender", "Education_Level", "Marital_Status", "Income_Category", "Card_Category"]
NUM = [c for c in X.columns if c not in CAT]
X = X[NUM + CAT]

X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=0, stratify=y)

prep = ColumnTransformer([
    ("num", Pipeline([("imp", SimpleImputer(strategy="median")),
                      ("std", StandardScaler())]), NUM),
    ("cat", Pipeline([("imp", SimpleImputer(strategy="constant", fill_value="inconnu")),
                      ("ohe", OneHotEncoder(handle_unknown="ignore", sparse_output=False))]), CAT),
], sparse_threshold=0)

model = Pipeline([
    ("prep", prep),
    ("clf", XGBClassifier(n_estimators=200, eval_metric="logloss", random_state=0)),
])
model.fit(X_train, y_train)

# Contrôle : on doit retrouver les chiffres du rapport
pred = model.predict(X_test)
score = model.predict_proba(X_test)[:, 1]
print("Rappel   :", round(recall_score(y_test, pred), 3))
print("Précision:", round(precision_score(y_test, pred), 3))
print("F1       :", round(f1_score(y_test, pred), 3))
print("ROC-AUC  :", round(roc_auc_score(y_test, score), 3))
tn, fp, fn, tp = confusion_matrix(y_test, pred).ravel()
print("Matrice  :", dict(TN=int(tn), FP=int(fp), FN=int(fn), TP=int(tp)))

# 1) Le modèle
joblib.dump(model, "model/model.joblib")

# 2) Valeurs par défaut (médiane / modalité la plus fréquente) pour les champs non saisis
defaults = {c: float(X_train[c].median()) for c in NUM}
defaults.update({c: str(X_train[c].mode()[0]) for c in CAT})
with open("model/defaults.json", "w", encoding="utf-8") as f:
    json.dump(defaults, f, ensure_ascii=False, indent=2)

# 3) Statistiques pour le dashboard
tmp = X.copy()
tmp["Exited"] = y
stats = {
    "total": int(len(y)),
    "partis": int(y.sum()),
    "restes": int((1 - y).sum()),
    "confusion": dict(TN=int(tn), FP=int(fp), FN=int(fn), TP=int(tp)),
    "churn_par_carte": tmp.groupby("Card_Category")["Exited"].mean().round(4).to_dict(),
    "churn_par_revenu": tmp.groupby("Income_Category")["Exited"].mean().round(4).to_dict(),
    "churn_par_inactivite": tmp.groupby("Months_Inactive_12_mon")["Exited"].mean().round(4).to_dict(),
}
with open("model/stats.json", "w", encoding="utf-8") as f:
    json.dump(stats, f, ensure_ascii=False, indent=2)

print("OK : model.joblib, defaults.json et stats.json créés dans model/")