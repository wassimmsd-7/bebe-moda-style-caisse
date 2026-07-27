# Application Caisse — Bèbè moda style

Point de vente physique (React + TypeScript + Vite). Consomme l'API
`bebe-moda-style-api` (à lancer en parallèle, sur le port 3000). Fonctionne au
clavier/souris ou au doigt (écran tactile) — les deux sont supportés.

## Lancer le projet

```bash
npm install
npm run dev
```

Ouvre `http://localhost:5175`.

## Se connecter

| Email | Mot de passe |
|---|---|
| caisse@bebemodastyle.dz | demo1234 |
| admin@bebemodastyle.dz | demo1234 |

## Comment ça marche

1. Recherche un produit (nom ou référence), clique dessus pour choisir la variante
   (couleur/taille), il s'ajoute au ticket.
2. Ajuste les quantités, retire un article si besoin.
3. Renseigne le téléphone du client si tu veux garder un historique (optionnel pour
   un paiement intégral, nécessaire pour suivre un versement/crédit).
4. Choisis le mode de paiement :
   - **Intégral** : le client paie tout, tout de suite.
   - **Versement** : indique un acompte, un nombre de versements et l'intervalle en
     jours — les échéances sont calculées et enregistrées automatiquement.
   - **Crédit** : même principe que le versement, pour une vente à crédit.
5. Valide la vente — le stock se déduit immédiatement, visible aussi sur le site et
   dans le panel admin en temps réel.

## Où retrouver les ventes de la caisse ?

Dans le panel admin (`bebe-moda-style-admin`), page **Commandes & ventes** : les
ventes en caisse apparaissent aux côtés des commandes du site, avec le détail des
échéances de versement/crédit.

---

# React + TypeScript + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend enabling type-aware lint rules by installing `oxlint-tsgolint` and editing `.oxlintrc.json`:

```json
{
  "$schema": "./node_modules/oxlint/configuration_schema.json",
  "plugins": ["react", "typescript", "oxc"],
  "options": {
    "typeAware": true
  },
  "rules": {
    "react/rules-of-hooks": "error",
    "react/only-export-components": ["warn", { "allowConstantExport": true }]
  }
}
```

See the [Oxlint rules documentation](https://oxc.rs/docs/guide/usage/linter/rules) for the full list of rules and categories.
