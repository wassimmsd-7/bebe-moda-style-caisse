import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function Login() {
  const { connecter } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("caisse@bebemodastyle.dz");
  const [motDePasse, setMotDePasse] = useState("");
  const [erreur, setErreur] = useState<string | null>(null);
  const [chargement, setChargement] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErreur(null);
    setChargement(true);
    try {
      await connecter(email, motDePasse);
      navigate("/");
    } catch {
      setErreur("Email ou mot de passe incorrect.");
    } finally {
      setChargement(false);
    }
  }

  return (
    <div style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "var(--bg)" }}>
      <form onSubmit={handleSubmit} className="card" style={{ width: 340 }}>
        <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
          <div style={{ fontSize: 20, fontWeight: 700 }}>
            <span style={{ color: "var(--pink)" }}>Bèbè mo</span>
            <span style={{ color: "var(--blue)" }}>da style</span>
          </div>
          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 4 }}>Caisse — point de vente</div>
        </div>

        <div style={{ marginBottom: 12 }}>
          <label htmlFor="email">Email</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div style={{ marginBottom: 16 }}>
          <label htmlFor="motDePasse">Mot de passe</label>
          <input id="motDePasse" type="password" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} placeholder="demo1234" required />
        </div>

        {erreur && <p style={{ color: "var(--red)", fontSize: 12, marginBottom: 12 }}>{erreur}</p>}

        <button type="submit" className="primary" style={{ width: "100%" }} disabled={chargement}>
          {chargement ? "Connexion..." : "Se connecter"}
        </button>

        <p style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 14, textAlign: "center" }}>
          Compte de démo : caisse@bebemodastyle.dz — mot de passe demo1234
        </p>
      </form>
    </div>
  );
}
