import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const SECTIONS = [
  {
    title: "Profil du client",
    fields: [
      { k: "Customer_Age", label: "Âge" },
      { k: "Gender", label: "Sexe", options: ["M", "F"] },
      { k: "Dependent_count", label: "Personnes à charge" },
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
        options: ["Blue", "Silver", "Gold", "Platinum"],
      },
      { k: "Months_on_book", label: "Ancienneté (mois)" },
      { k: "Total_Relationship_Count", label: "Nombre de produits détenus" },
      { k: "Months_Inactive_12_mon", label: "Mois d'inactivité (12 mois)" },
      {
        k: "Contacts_Count_12_mon",
        label: "Contacts avec la banque (12 mois)",
      },
    ],
  },
  {
    title: "Activité financière",
    fields: [
      { k: "Credit_Limit", label: "Limite de crédit" },
      { k: "Total_Revolving_Bal", label: "Solde revolving" },
      { k: "Avg_Open_To_Buy", label: "Crédit disponible moyen" },
      { k: "Total_Trans_Amt", label: "Montant total des transactions" },
      { k: "Total_Trans_Ct", label: "Nombre de transactions" },
      { k: "Total_Amt_Chng_Q4_Q1", label: "Variation des montants (T4/T1)" },
      {
        k: "Total_Ct_Chng_Q4_Q1",
        label: "Variation du nombre de transactions (T4/T1)",
      },
      {
        k: "Avg_Utilization_Ratio",
        label: "Taux d'utilisation du crédit (0 à 1)",
      },
    ],
  },
];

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
        "http://localhost:5000/api/predict",
        form,
      );
      navigate("/resultats", { state: { result: data, input: form } });
    } catch {
      setError(
        "Impossible de joindre l'API. Vérifiez que le serveur Flask est lancé.",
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
        la valeur par défaut (médiane ou modalité la plus fréquente).
      </p>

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
                    value={form[f.k] ?? ""}
                    onChange={(e) => change(f.k, e.target.value)}
                  />
                )}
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
