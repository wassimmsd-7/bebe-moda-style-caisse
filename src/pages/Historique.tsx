import { useEffect, useState, Fragment } from "react";
import { api } from "../api/client";

interface LigneVente {
  produitId: string;
  quantite: number;
  prixUnitaire: number;
}

interface Echeance {
  id: string;
  montant: number;
  dateEcheance: string;
  payee: boolean;
}

interface Vente {
  id: string;
  clientId?: string;
  caissier: string;
  lignes: LigneVente[];
  total: number;
  modePaiement: "INTEGRAL" | "VERSEMENT" | "CREDIT";
  echeances: Echeance[];
  dateHeure: string;
}

interface Produit {
  id: string;
  nom: string;
}

const GROUPES: { cle: "INTEGRAL" | "VERSEMENT" | "CREDIT"; titre: string; couleur: string }[] = [
  { cle: "INTEGRAL", titre: "Paiement intégral", couleur: "ok" },
  { cle: "VERSEMENT", titre: "Versement", couleur: "orange" },
  { cle: "CREDIT", titre: "Crédit", couleur: "rouge" },
];

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function Historique() {
  const [ventes, setVentes] = useState<Vente[]>([]);
  const [produits, setProduits] = useState<Produit[]>([]);
  const [chargement, setChargement] = useState(true);
  const [detailOuvert, setDetailOuvert] = useState<string | null>(null);

  useEffect(() => {
    async function charger() {
      const [ventesRes, produitsRes] = await Promise.all([
        api.get("/caisse/ventes"),
        api.get("/produits"),
      ]);
      setVentes(ventesRes.data);
      setProduits(produitsRes.data);
      setChargement(false);
    }
    charger();
  }, []);

  function nomProduit(produitId: string) {
    return produits.find((p) => p.id === produitId)?.nom || "Produit";
  }

  if (chargement) return <div style={{ padding: 24 }}><p>Chargement...</p></div>;

  const totalGeneral = ventes.reduce((s, v) => s + v.total, 0);

  return (
    <div style={{ padding: 16 }}>
      <h1 style={{ fontSize: 20, fontWeight: 600, marginBottom: 4 }}>Historique des ventes en caisse</h1>
      <p style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: "1.25rem" }}>
        {ventes.length} vente(s) — {formatDA(totalGeneral)} au total
      </p>

      {GROUPES.map((groupe) => {
        const ventesGroupe = ventes.filter((v) => v.modePaiement === groupe.cle);
        const totalGroupe = ventesGroupe.reduce((s, v) => s + v.total, 0);
        return (
          <div key={groupe.cle} className="card" style={{ marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 10 }}>
              <p style={{ fontSize: 13, fontWeight: 600, margin: 0 }}>{groupe.titre}</p>
              <span className={`badge ${groupe.couleur}`}>{ventesGroupe.length}</span>
              <span style={{ fontSize: 12, color: "var(--text-secondary)", marginLeft: "auto" }}>{formatDA(totalGroupe)}</span>
            </div>

            {ventesGroupe.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted)", margin: 0 }}>Aucune vente de ce type pour le moment.</p>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Caissier</th>
                    <th>Total</th>
                    {groupe.cle !== "INTEGRAL" && <th>Échéances</th>}
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {ventesGroupe.map((v) => (
                    <Fragment key={v.id}>
                      <tr>
                        <td style={{ fontSize: 12 }}>{formatDate(v.dateHeure)}</td>
                        <td style={{ fontSize: 12 }}>{v.caissier}</td>
                        <td>{formatDA(v.total)}</td>
                        {groupe.cle !== "INTEGRAL" && (
                          <td style={{ fontSize: 12 }}>
                            {v.echeances.filter((e) => !e.payee).length > 0 ? (
                              <span className="badge orange">{v.echeances.filter((e) => !e.payee).length} à venir</span>
                            ) : (
                              <span className="badge ok">Soldé</span>
                            )}
                          </td>
                        )}
                        <td>
                          <button className="ghost" onClick={() => setDetailOuvert(detailOuvert === v.id ? null : v.id)}>
                            {detailOuvert === v.id ? "Masquer" : "Détails"}
                          </button>
                        </td>
                      </tr>
                      {detailOuvert === v.id && (
                        <tr>
                          <td colSpan={groupe.cle !== "INTEGRAL" ? 5 : 4} style={{ background: "var(--surface-2)" }}>
                            <div style={{ padding: "8px 4px", fontSize: 12 }}>
                              <p style={{ margin: "0 0 6px", fontWeight: 600 }}>Articles</p>
                              {v.lignes.map((l, i) => (
                                <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                                  <span>{nomProduit(l.produitId)} × {l.quantite}</span>
                                  <span>{formatDA(l.prixUnitaire * l.quantite)}</span>
                                </div>
                              ))}
                              {v.echeances.length > 0 && (
                                <div style={{ marginTop: 8 }}>
                                  <p style={{ margin: "0 0 4px", fontWeight: 600 }}>Échéances</p>
                                  {v.echeances.map((e) => (
                                    <div key={e.id} style={{ display: "flex", justifyContent: "space-between" }}>
                                      <span>{new Date(e.dateEcheance).toLocaleDateString("fr-FR")}</span>
                                      <span>{formatDA(e.montant)} — {e.payee ? "payée" : "à payer"}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        );
      })}
    </div>
  );
}
