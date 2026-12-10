import { useLocation, Link } from "react-router-dom";

const COULEURS = { faible: "#1e8e4e", moyen: "#e08a00", élevé: "#c0392b" };

const RECOS = {
  élevé: [
    "Contacter le client rapidement (conseiller dédié).",
    "Proposer une offre de fidélisation (frais réduits, taux préférentiel).",
    "Analyser les raisons de l'inactivité.",
  ],
  moyen: [
    "Surveiller l'activité du compte les prochains mois.",
    "Envoyer une offre ciblée sur l'usage de la carte.",
  ],
  faible: [
    "Aucune action urgente.",
    "Maintenir la relation habituelle et proposer des produits complémentaires.",
  ],
};

export default function Resultats() {
  const { state } = useLocation();

  if (!state?.result) {
    return (
      <div className="card">
        <p>Aucune analyse pour le moment.</p>
        <Link to="/">Lancer une nouvelle analyse</Link>
      </div>
    );
  }

  const { probabilite, libelle, niveau_risque } = state.result;
  const pct = +(probabilite * 100).toFixed(1);
  const color = COULEURS[niveau_risque];
  const saisies = Object.entries(state.input).filter(([, v]) => v !== "");

  return (
    <div>
      <h2 className="page-title">Résultat de l'analyse</h2>
      <p className="page-sub">{libelle}</p>

      <div className="result-grid">
        <div className="card gauge-wrap">
          <h3>Probabilité de départ</h3>
          <div>
            <svg className="gauge" viewBox="0 0 200 110">
              <path
                d="M 10 100 A 90 90 0 0 1 190 100"
                fill="none"
                stroke="#e8ecf3"
                strokeWidth="16"
                strokeLinecap="round"
                pathLength="100"
              />
              <path
                d="M 10 100 A 90 90 0 0 1 190 100"
                fill="none"
                stroke={color}
                strokeWidth="16"
                strokeLinecap="round"
                pathLength="100"
                strokeDasharray={`${pct} 100`}
              />
            </svg>
            <div className="gauge-value" style={{ color }}>
              {pct} %
            </div>
            <div className="gauge-label">risque de départ estimé</div>
          </div>
          <span className="badge" style={{ background: color }}>
            Risque {niveau_risque}
          </span>
          <div className="reco" style={{ textAlign: "left" }}>
            <strong>Actions recommandées</strong>
            <ul>
              {RECOS[niveau_risque].map((r) => (
                <li key={r}>{r}</li>
              ))}
            </ul>
          </div>
        </div>

        <div className="card">
          <h3>Données saisies</h3>
          {saisies.length === 0 ? (
            <p className="hint">
              Toutes les valeurs par défaut ont été utilisées.
            </p>
          ) : (
            <table className="data">
              <tbody>
                {saisies.map(([k, v]) => (
                  <tr key={k}>
                    <td>{k.replaceAll("_", " ")}</td>
                    <td>{v}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      <Link to="/">
        <button className="btn btn-light">Nouvelle analyse</button>
      </Link>
    </div>
  );
}
