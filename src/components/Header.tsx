import { NavLink } from "react-router-dom";
import { LogOut } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export function Header() {
  const { utilisateur, deconnecter } = useAuth();

  return (
    <header style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "0.75rem 1.5rem", background: "var(--surface)", borderBottom: "1px solid var(--border)" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        <div style={{ fontSize: 16, fontWeight: 700 }}>
          <span style={{ color: "var(--pink)" }}>Bèbè mo</span>
          <span style={{ color: "var(--blue)" }}>da style</span>
          <span style={{ fontSize: 12, color: "var(--text-muted)", fontWeight: 400, marginLeft: 10 }}>Caisse</span>
        </div>
        <nav style={{ display: "flex", gap: 6 }}>
          <NavLink
            to="/"
            end
            style={({ isActive }) => ({
              fontSize: 13,
              padding: "6px 12px",
              borderRadius: "var(--radius)",
              textDecoration: "none",
              color: isActive ? "var(--pink-dark)" : "var(--text-secondary)",
              background: isActive ? "var(--pink-light)" : "transparent",
              fontWeight: isActive ? 600 : 500,
            })}
          >
            Caisse
          </NavLink>
          <NavLink
            to="/historique"
            style={({ isActive }) => ({
              fontSize: 13,
              padding: "6px 12px",
              borderRadius: "var(--radius)",
              textDecoration: "none",
              color: isActive ? "var(--pink-dark)" : "var(--text-secondary)",
              background: isActive ? "var(--pink-light)" : "transparent",
              fontWeight: isActive ? 600 : 500,
            })}
          >
            Historique des ventes
          </NavLink>
        </nav>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 12, color: "var(--text-secondary)" }}>{utilisateur?.nom}</span>
        <button className="ghost" onClick={deconnecter}><LogOut size={14} /></button>
      </div>
    </header>
  );
}
