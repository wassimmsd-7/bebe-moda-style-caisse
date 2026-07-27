import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import { api } from "../api/client";

interface Utilisateur {
  id: string;
  nom: string;
  role: string;
}

interface AuthContextValue {
  utilisateur: Utilisateur | null;
  connecter: (email: string, motDePasse: string) => Promise<void>;
  deconnecter: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [utilisateur, setUtilisateur] = useState<Utilisateur | null>(() => {
    const stocke = localStorage.getItem("utilisateur-caisse");
    return stocke ? JSON.parse(stocke) : null;
  });

  async function connecter(email: string, motDePasse: string) {
    const { data } = await api.post("/auth/login", { email, motDePasse });
    localStorage.setItem("token-caisse", data.token);
    localStorage.setItem("utilisateur-caisse", JSON.stringify(data.utilisateur));
    setUtilisateur(data.utilisateur);
  }

  function deconnecter() {
    localStorage.removeItem("token-caisse");
    localStorage.removeItem("utilisateur-caisse");
    setUtilisateur(null);
  }

  return (
    <AuthContext.Provider value={{ utilisateur, connecter, deconnecter }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth doit être utilisé à l'intérieur de AuthProvider");
  return ctx;
}
