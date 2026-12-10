# Atlas Bank : prédiction du churn bancaire

Application web qui prédit le risque de départ d'un client (modèle XGBoost sur le jeu de données BankChurners).

- **Backend** : Flask (API de prédiction et de statistiques)
- **Frontend** : React + Vite + Recharts

## Lancer le projet

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate        # Mac/Linux : source .venv/bin/activate
pip install -r requirements.txt
python train_save.py          # entraîne et sauvegarde le modèle
python app.py                 # API sur http://localhost:5000
```

### Frontend

```bash
cd frontend
npm install
npm run dev                   # site sur http://localhost:5173
```

## Performance du modèle (jeu de test)

Rappel 0.877 · Précision 0.938 · F1 0.906 · ROC-AUC 0.994
