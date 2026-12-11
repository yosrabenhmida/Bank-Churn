import { useEffect, useState } from "react";
import axios from "axios";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid,
} from "recharts";

const toArray = (obj) =>
  Object.entries(obj).map(([name, v]) => ({
    name,
    taux: +(v * 100).toFixed(1),
  }));

function Taux({ title, data }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={toArray(data)}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e7ef" />
          <XAxis dataKey="name" tick={{ fontSize: 12 }} />
          <YAxis unit="%" />
          <Tooltip formatter={(v) => `${v} %`} />
          <Bar
            dataKey="taux"
            name="Taux de départ"
            fill="#13315c"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_URL}/api/stats`)
      .then((r) => setStats(r.data))
      .catch(() => setError("Impossible de joindre l'API."));
  }, []);

  if (error) return <div className="error">{error}</div>;
  if (!stats) return <p>Chargement...</p>;

  const c = stats.confusion;
  const taux = ((stats.partis / stats.total) * 100).toFixed(1);
  const rappel = ((c.TP / (c.TP + c.FN)) * 100).toFixed(1);
  const repartition = [
    { name: "Restés", value: stats.restes },
    { name: "Partis", value: stats.partis },
  ];

  return (
    <div>
      <h2 className="page-title">Tableau de bord</h2>
      <p className="page-sub">
        Vue d'ensemble de la clientèle et performance du modèle.
      </p>

      <div className="kpis">
        <div className="kpi">
          <span>Clients analysés</span>
          <strong>{stats.total.toLocaleString("fr-FR")}</strong>
        </div>
        <div className="kpi red">
          <span>Clients partis</span>
          <strong>{stats.partis.toLocaleString("fr-FR")}</strong>
        </div>
        <div className="kpi gold">
          <span>Taux de départ</span>
          <strong>{taux} %</strong>
        </div>
        <div className="kpi green">
          <span>Départs détectés (rappel)</span>
          <strong>{rappel} %</strong>
        </div>
      </div>

      <div className="two-cols">
        <div className="card">
          <h3>Répartition des clients</h3>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie
                data={repartition}
                dataKey="value"
                nameKey="name"
                innerRadius={55}
                outerRadius={90}
                label
              >
                <Cell fill="#13315c" />
                <Cell fill="#c0392b" />
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3>Matrice de confusion (jeu de test)</h3>
          <table className="confusion">
            <thead>
              <tr>
                <th></th>
                <th>Prédit : reste</th>
                <th>Prédit : part</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th>Réel : reste</th>
                <td className="ok">{c.TN}</td>
                <td className="ko">{c.FP}</td>
              </tr>
              <tr>
                <th>Réel : part</th>
                <td className="ko">{c.FN}</td>
                <td className="ok">{c.TP}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <Taux
        title="Taux de départ par catégorie de carte"
        data={stats.churn_par_carte}
      />
      <Taux
        title="Taux de départ par tranche de revenu"
        data={stats.churn_par_revenu}
      />
      <Taux
        title="Taux de départ par mois d'inactivité"
        data={stats.churn_par_inactivite}
      />
    </div>
  );
}
