import { Routes, Route, NavLink } from "react-router-dom";
import Prediction from "./pages/Prediction";
import Resultats from "./pages/Resultats";
import Dashboard from "./pages/Dashboard";

export default function App() {
  return (
    <>
      <header className="header">
        <div className="header-inner">
          <div className="brand">
            <div className="logo">A</div>
            <div>
              <h1>Atlas Bank</h1>
              <small>
                Centre de fidélisation · Détection du risque de départ
              </small>
            </div>
          </div>
          <nav className="nav">
            <NavLink to="/" end>
              Nouvelle analyse
            </NavLink>
            <NavLink to="/resultats">Résultats</NavLink>
            <NavLink to="/dashboard">Tableau de bord</NavLink>
          </nav>
        </div>
      </header>

      <main className="container">
        <Routes>
          <Route path="/" element={<Prediction />} />
          <Route path="/resultats" element={<Resultats />} />
          <Route path="/dashboard" element={<Dashboard />} />
        </Routes>
      </main>

      <div className="footer">
        Atlas Bank · Outil interne d'aide à la décision · Modèle XGBoost
      </div>
    </>
  );
}
