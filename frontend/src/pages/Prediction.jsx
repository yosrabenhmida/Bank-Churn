import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

// hint = aide affichée sous le champ, ex = exemple affiché dans la case
const SECTIONS = [
  {
    title: "Profil du client",
    fields: [
      {
        k: "Customer_Age",
        label: "Âge",
        ex: 45,
        min: 18,
        max: 100,
        hint: "En années (courant : 26 à 73)",
      },
      { k: "Gender", label: "Sexe", options: ["M", "F"] },
      {
        k: "Dependent_count",
        label: "Personnes à charge",
        ex: 2,
        min: 0,
        max: 10,
        hint: "Enfants ou proches à charge (0 à 5)",
      },
      {
        k: "Education_Level",
        label: "Niveau d'études",
        options: [
          "Graduate",
          "High School",
          "Unknown",
          "Uneducated",
          "College",
          "Post-Graduate",
          "Doctorate",
        ],
      },
      {
        k: "Marital_Status",
        label: "Situation familiale",
        options: ["Married", "Single", "Divorced", "Unknown"],
      },
      {
        k: "Income_Category",
        label: "Tranche de revenu",
        hint: "Revenu annuel en dollars",
        options: [
          "Less than $40K",
          "$40K - $60K",
          "$60K - $80K",
          "$80K - $120K",
          "$120K +",
          "Unknown",
        ],
      },
    ],
  },
  {
    title: "Relation avec la banque",
    fields: [
      {
        k: "Card_Category",
        label: "Type de carte",
        hint: "Blue = la plus courante, Platinum = la plus rare",
        options: ["Blue", "Silver", "Gold", "Platinum"],
      },
      {
        k: "Months_on_book",
        label: "Ancienneté (mois)",
        ex: 36,
        min: 0,
        max: 120,
        hint: "Depuis combien de mois est-il client ? (13 à 56)",
      },
      {
        k: "Total_Relationship_Count",
        label: "Nombre de produits détenus",
        ex: 4,
        min: 1,
        max: 10,
        hint: "Compte, carte, épargne, crédit... (1 à 6)",
      },
      {
        k: "Months_Inactive_12_mon",
        label: "Mois d'inactivité (12 mois)",
        ex: 2,
        min: 0,
        max: 12,
        hint: "Mois sans aucune transaction sur l'année (0 à 6)",
      },
      {
        k: "Contacts_Count_12_mon",
        label: "Contacts avec la banque (12 mois)",
        ex: 2,
        min: 0,
        max: 12,
        hint: "Appels ou visites sur l'année (0 à 6)",
      },
    ],
  },
  {
    title: "Activité financière",
    fields: [
      {
        k: "Credit_Limit",
        label: "Limite de crédit",
        ex: 8000,
        min: 0,
        hint: "Plafond de la carte en $ (1 400 à 35 000)",
      },
      {
        k: "Total_Revolving_Bal",
        label: "Solde revolving",
        ex: 1100,
        min: 0,
        hint: "Montant non remboursé en $ (0 à 2 500)",
      },
      {
        k: "Avg_Open_To_Buy",
        label: "Crédit disponible moyen",
        ex: 6900,
        min: 0,
        hint: "Environ : limite de crédit − solde revolving",
      },
      {
        k: "Total_Trans_Amt",
        label: "Montant total des transactions",
        ex: 4400,
        min: 0,
        hint: "Total dépensé sur 12 mois en $ (500 à 18 500)",
      },
      {
        k: "Total_Trans_Ct",
        label: "Nombre de transactions",
        ex: 65,
        min: 0,
        hint: "Nombre d'opérations sur 12 mois (10 à 140)",
      },
      {
        k: "Total_Amt_Chng_Q4_Q1",
        label: "Variation des montants (T4/T1)",
        ex: 0.75,
        min: 0,
        hint: "Montants T4 ÷ montants T1. 1 = stable, < 1 = baisse (0 à 3)",
      },
      {
        k: "Total_Ct_Chng_Q4_Q1",
        label: "Variation du nombre de transactions (T4/T1)",
        ex: 0.7,
        min: 0,
        hint: "Nombre T4 ÷ nombre T1. 1 = stable, < 1 = baisse (0 à 3)",
      },
      {
        k: "Avg_Utilization_Ratio",
        label: "Taux d'utilisation du crédit (0 à 1)",
        ex: 0.25,
        min: 0,
        max: 1,
        hint: "Solde revolving ÷ limite de crédit. Ex : 0.25 = 25 %",
      },
    ],
  },
];

// Exemple complet pour tester rapidement
const EXEMPLE = {
  Customer_Age: 45,
  Gender: "F",
  Dependent_count: 2,
  Education_Level: "Graduate",
  Marital_Status: "Married",
  Income_Category: "$40K - $60K",
  Card_Category: "Blue",
  Months_on_book: 36,
  Total_Relationship_Count: 3,
  Months_Inactive_12_mon: 3,
  Contacts_Count_12_mon: 3,
  Credit_Limit: 8000,
  Total_Revolving_Bal: 1100,
  Avg_Open_To_Buy: 6900,
  Total_Trans_Amt: 2500,
  Total_Trans_Ct: 45,
  Total_Amt_Chng_Q4_Q1: 0.6,
  Total_Ct_Chng_Q4_Q1: 0.5,
  Avg_Utilization_Ratio: 0.14,
};

const hintStyle = { fontSize: "0.75rem", color: "#6b7280", marginTop: 4 };

export default function Prediction() {
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const change = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await axios.post(
        `${import.meta.env.VITE_API_URL}/api/predict`,
        form,
      );
      navigate("/resultats", { state: { result: data, input: form } });
    } catch {
      setError(
        "Impossible de joindre l'API. Le serveur peut mettre jusqu'à 1 minute à démarrer : patientez puis réessayez.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <h2 className="page-title">Analyse du risque de départ</h2>
      <p className="page-sub">
        Renseignez les informations du client. Les champs laissés vides prennent
        la valeur par défaut (médiane ou modalité la plus fréquente). Les
        valeurs grisées sont des exemples, et la ligne sous chaque champ
        indique ce qu'il faut saisir.
      </p>

      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <button
          type="button"
          className="btn"
          onClick={() => setForm(EXEMPLE)}
        >
          Remplir un exemple
        </button>
        <button type="button" className="btn" onClick={() => setForm({})}>
          Vider le formulaire
        </button>
      </div>

      {SECTIONS.map((s) => (
        <div className="card" key={s.title}>
          <h3>{s.title}</h3>
          <div className="grid">
            {s.fields.map((f) => (
              <div className="field" key={f.k}>
                <label>{f.label}</label>
                {f.options ? (
                  <select
                    value={form[f.k] ?? ""}
                    onChange={(e) => change(f.k, e.target.value)}
                  >
                    <option value="">(par défaut)</option>
                    {f.options.map((o) => (
                      <option key={o} value={o}>
                        {o}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="number"
                    step="any"
                    min={f.min}
                    max={f.max}
                    placeholder={f.ex !== undefined ? `ex : ${f.ex}` : ""}
                    value={form[f.k] ?? ""}
                    onChange={(e) => change(f.k, e.target.value)}
                  />
                )}
                {f.hint && <small style={hintStyle}>{f.hint}</small>}
              </div>
            ))}
          </div>
        </div>
      ))}

      <button className="btn" type="submit" disabled={loading}>
        {loading ? "Analyse en cours..." : "Lancer l'analyse"}
      </button>
      {error && <div className="error">{error}</div>}
    </form>
  );
}