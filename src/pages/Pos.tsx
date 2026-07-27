import { useEffect, useState } from "react";
import { Search, Trash2 } from "lucide-react";
import { api, API_URL } from "../api/client";

interface Variante {
  id: string;
  produitId: string;
  couleur?: string;
  taille?: string;
  stock: number;
}

interface Produit {
  id: string;
  reference: string;
  nom: string;
  prixVente: number;
  imageUrl?: string;
  variantes: Variante[];
}

interface LigneTicket {
  produitId: string;
  varianteId: string;
  nom: string;
  couleur?: string;
  taille?: string;
  prixUnitaire: number;
  quantite: number;
  stockDisponible: number;
}

type ModePaiement = "INTEGRAL" | "VERSEMENT" | "CREDIT";

function formatDA(montant: number) {
  return `${montant.toLocaleString("fr-FR")} DA`;
}

export function Pos() {
  const [produits, setProduits] = useState<Produit[]>([]);
  const [recherche, setRecherche] = useState("");
  const [produitOuvertId, setProduitOuvertId] = useState<string | null>(null);
  const [ticket, setTicket] = useState<LigneTicket[]>([]);

  const [clientNom, setClientNom] = useState("");
  const [clientTelephone, setClientTelephone] = useState("");
  const [modePaiement, setModePaiement] = useState<ModePaiement>("INTEGRAL");
  const [acompte, setAcompte] = useState("0");
  const [nombreVersements, setNombreVersements] = useState("2");
  const [intervalleJours, setIntervalleJours] = useState("30");

  const [venteEnCours, setVenteEnCours] = useState(false);
  const [message, setMessage] = useState<{ type: "succes" | "erreur"; texte: string } | null>(null);

  async function chargerProduits() {
    const { data } = await api.get("/produits");
    setProduits(data);
  }

  useEffect(() => {
    chargerProduits();
  }, []);

  const produitsFiltres = produits.filter(
    (p) =>
      p.nom.toLowerCase().includes(recherche.toLowerCase()) ||
      p.reference.toLowerCase().includes(recherche.toLowerCase())
  );

  function ajouterAuTicket(produit: Produit, variante: Variante) {
    setTicket((prev) => {
      const existant = prev.find((l) => l.varianteId === variante.id);
      if (existant) {
        return prev.map((l) =>
          l.varianteId === variante.id ? { ...l, quantite: Math.min(l.quantite + 1, variante.stock) } : l
        );
      }
      return [
        ...prev,
        {
          produitId: produit.id,
          varianteId: variante.id,
          nom: produit.nom,
          couleur: variante.couleur,
          taille: variante.taille,
          prixUnitaire: produit.prixVente,
          quantite: 1,
          stockDisponible: variante.stock,
        },
      ];
    });
    setProduitOuvertId(null);
  }

  function modifierQuantite(varianteId: string, quantite: number) {
    setTicket((prev) =>
      prev.map((l) => (l.varianteId === varianteId ? { ...l, quantite: Math.max(1, Math.min(quantite, l.stockDisponible)) } : l))
    );
  }

  function retirerLigne(varianteId: string) {
    setTicket((prev) => prev.filter((l) => l.varianteId !== varianteId));
  }

  const total = ticket.reduce((s, l) => s + l.prixUnitaire * l.quantite, 0);
  const acompteNum = Number(acompte) || 0;
  const resteAPayer = total - acompteNum;

  function genererEcheances() {
    const n = Math.max(1, Number(nombreVersements) || 1);
    const intervalle = Math.max(1, Number(intervalleJours) || 30);
    const montantParVersement = Math.floor(resteAPayer / n);
    const echeances = [];
    let cumul = 0;
    for (let i = 1; i <= n; i++) {
      const montant = i === n ? resteAPayer - cumul : montantParVersement;
      cumul += montant;
      const date = new Date();
      date.setDate(date.getDate() + intervalle * i);
      echeances.push({ montant, dateEcheance: date.toISOString() });
    }
    return echeances;
  }

  function reinitialiserTicket() {
    setTicket([]);
    setClientNom("");
    setClientTelephone("");
    setModePaiement("INTEGRAL");
    setAcompte("0");
  }

  async function handleValiderVente() {
    if (ticket.length === 0) return;
    setVenteEnCours(true);
    setMessage(null);
    try {
      let clientId: string | undefined;
      if (clientTelephone) {
        const { data: client } = await api.post("/clients", { nom: clientNom || "Client caisse", telephone: clientTelephone });
        clientId = client.id;
      }

      const payload: any = {
        clientId,
        lignes: ticket.map((l) => ({ produitId: l.produitId, varianteId: l.varianteId, quantite: l.quantite })),
        modePaiement,
      };
      if (modePaiement !== "INTEGRAL") {
        payload.acompte = acompteNum;
        payload.echeances = genererEcheances();
      }

      await api.post("/caisse/ventes", payload);
      setMessage({ type: "succes", texte: `Vente enregistrée — ${formatDA(total)}` });
      reinitialiserTicket();
      await chargerProduits();
    } catch (err: any) {
      setMessage({ type: "erreur", texte: err?.response?.data?.erreur || "Erreur lors de l'enregistrement de la vente." });
    } finally {
      setVenteEnCours(false);
    }
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: "1.3fr 1fr", gap: 16, padding: 16 }}>
      <div className="card">
        <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14 }}>
          <Search size={18} color="var(--text-secondary)" />
          <input placeholder="Chercher un produit (nom ou référence)" value={recherche} onChange={(e) => setRecherche(e.target.value)} />
        </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(140px, 1fr))", gap: 10, maxHeight: "70vh", overflowY: "auto" }}>
            {produitsFiltres.map((p) => {
              const stockTotal = p.variantes.reduce((s, v) => s + v.stock, 0);
              const rupture = stockTotal === 0;
              return (
                <div key={p.id} style={{ position: "relative" }}>
                  <button
                    onClick={() => setProduitOuvertId(produitOuvertId === p.id ? null : p.id)}
                    disabled={rupture}
                    style={{ width: "100%", textAlign: "left", padding: 8, height: "100%" }}
                  >
                    <div style={{ position: "relative" }}>
                      {p.imageUrl ? (
                        <img src={`${API_URL}${p.imageUrl}`} alt={p.nom} style={{ width: "100%", height: 70, objectFit: "cover", borderRadius: 6, marginBottom: 6, opacity: rupture ? 0.4 : 1 }} />
                      ) : (
                        <div style={{ width: "100%", height: 70, background: "var(--surface-2)", borderRadius: 6, marginBottom: 6, opacity: rupture ? 0.4 : 1 }} />
                      )}
                      {rupture && (
                        <span
                          className="badge rouge"
                          style={{ position: "absolute", top: 4, left: 4, fontSize: 9 }}
                        >
                          Rupture de stock
                        </span>
                      )}
                    </div>
                    <p style={{ fontSize: 11, fontWeight: 500, margin: "0 0 2px", lineHeight: 1.3, color: rupture ? "var(--text-muted)" : "inherit" }}>{p.nom}</p>
                    <p style={{ fontSize: 11, color: "var(--text-secondary)", margin: 0 }}>{formatDA(p.prixVente)}</p>
                  </button>

                  {produitOuvertId === p.id && (
                    <div className="card" style={{ position: "absolute", top: "100%", left: 0, zIndex: 10, width: 200, marginTop: 4 }}>
                      <p style={{ fontSize: 11, fontWeight: 600, margin: "0 0 6px" }}>Choisir une variante</p>
                      {p.variantes.map((v) => (
                        <button
                          key={v.id}
                          onClick={() => ajouterAuTicket(p, v)}
                          disabled={v.stock === 0}
                          style={{ width: "100%", textAlign: "left", fontSize: 11, marginBottom: 4 }}
                        >
                          {[v.couleur, v.taille].filter(Boolean).join(" · ") || "Unique"} — {v.stock === 0 ? "épuisé" : `${v.stock} en stock`}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="card" style={{ display: "flex", flexDirection: "column" }}>
          <p style={{ fontSize: 13, fontWeight: 600, margin: "0 0 10px" }}>Ticket en cours</p>

          <div style={{ flex: 1, overflowY: "auto", marginBottom: 10 }}>
            {ticket.length === 0 ? (
              <p style={{ fontSize: 12, color: "var(--text-muted)" }}>Aucun article — clique sur un produit à gauche.</p>
            ) : (
              ticket.map((l) => (
                <div key={l.varianteId} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "6px 0", borderBottom: "1px solid var(--border)" }}>
                  <div>
                    <p style={{ fontSize: 12, fontWeight: 500, margin: 0 }}>{l.nom}</p>
                    <p style={{ fontSize: 11, color: "var(--text-secondary)", margin: "2px 0" }}>{[l.couleur, l.taille].filter(Boolean).join(" · ")}</p>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button className="ghost" onClick={() => modifierQuantite(l.varianteId, l.quantite - 1)} style={{ padding: "2px 8px" }}>-</button>
                      <span style={{ fontSize: 12 }}>{l.quantite}</span>
                      <button className="ghost" onClick={() => modifierQuantite(l.varianteId, l.quantite + 1)} style={{ padding: "2px 8px" }} disabled={l.quantite >= l.stockDisponible}>+</button>
                      <button className="ghost" onClick={() => retirerLigne(l.varianteId)} style={{ padding: "2px 6px" }}><Trash2 size={12} /></button>
                    </div>
                  </div>
                  <p style={{ fontSize: 13, fontWeight: 500 }}>{formatDA(l.prixUnitaire * l.quantite)}</p>
                </div>
              ))
            )}
          </div>

          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 18, fontWeight: 700, padding: "10px 0", borderTop: "1px solid var(--border-strong)", marginBottom: 10 }}>
            <span>Total</span>
            <span>{formatDA(total)}</span>
          </div>

          <div style={{ marginBottom: 10 }}>
            <label htmlFor="clientTelephone">Téléphone client (optionnel)</label>
            <input id="clientTelephone" value={clientTelephone} onChange={(e) => setClientTelephone(e.target.value)} placeholder="05XX XX XX XX" />
          </div>
          {clientTelephone && (
            <div style={{ marginBottom: 10 }}>
              <label htmlFor="clientNom">Nom du client</label>
              <input id="clientNom" value={clientNom} onChange={(e) => setClientNom(e.target.value)} />
            </div>
          )}

          <label>Mode de paiement</label>
          <div style={{ display: "flex", gap: 6, marginBottom: 10 }}>
            {(["INTEGRAL", "VERSEMENT", "CREDIT"] as ModePaiement[]).map((m) => (
              <button
                key={m}
                onClick={() => setModePaiement(m)}
                style={modePaiement === m ? { flex: 1, background: "var(--green-light)", borderColor: "var(--green)", color: "var(--green)" } : { flex: 1 }}
              >
                {m === "INTEGRAL" ? "Intégral" : m === "VERSEMENT" ? "Versement" : "Crédit"}
              </button>
            ))}
          </div>

          {modePaiement !== "INTEGRAL" && (
            <div style={{ background: "var(--surface-2)", borderRadius: "var(--radius)", padding: 10, marginBottom: 10 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 6 }}>
                <div>
                  <label htmlFor="acompte">Acompte (DA)</label>
                  <input id="acompte" type="number" value={acompte} onChange={(e) => setAcompte(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="nbVersements">Nb. versements</label>
                  <input id="nbVersements" type="number" min={1} value={nombreVersements} onChange={(e) => setNombreVersements(e.target.value)} />
                </div>
                <div>
                  <label htmlFor="intervalle">Intervalle (jours)</label>
                  <input id="intervalle" type="number" min={1} value={intervalleJours} onChange={(e) => setIntervalleJours(e.target.value)} />
                </div>
              </div>
              <p style={{ fontSize: 11, color: "var(--text-secondary)", margin: 0 }}>
                Reste à payer après acompte : {formatDA(resteAPayer)} réparti sur {nombreVersements} versement(s)
              </p>
            </div>
          )}

          {message && (
            <p style={{ fontSize: 12, color: message.type === "succes" ? "var(--green)" : "var(--red)", marginBottom: 8 }}>
              {message.texte}
            </p>
          )}

          <button className="primary" style={{ width: "100%" }} disabled={ticket.length === 0 || venteEnCours} onClick={handleValiderVente}>
            {venteEnCours ? "Enregistrement..." : "Valider la vente"}
          </button>
        </div>
      </div>
  );
}
