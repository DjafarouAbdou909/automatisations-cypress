# Orange Money Simulator — cas de test Cypress

Ce dépôt contient la version Cypress des 46 cas de test E2E du simulateur Orange Money, écrite à partir de la suite Playwright `orange-money-playwright`. Les deux suites gardent les mêmes identifiants, les mêmes données et les mêmes vérifications. On peut ainsi comparer les deux outils sur un périmètre identique.

## Prérequis

- Node.js 22 ou plus récent ;
- Google Chrome. Cypress 16 déclare son navigateur intégré, Electron, obsolète : les scripts utilisent donc Chrome ;
- le simulateur lancé, avec son frontend joignable à l'adresse `APP_URL`. L'API est appelée à travers le frontend.

## Installation

```bash
npm ci
npx cypress verify
cp .env.example .env
```

Renseignez ensuite `.env` avec les comptes de démonstration du simulateur. Ce fichier est ignoré par Git.

## Configuration

| Variable | Rôle |
| --- | --- |
| `APP_URL` | Adresse du frontend testé |
| `APP_USER` | Abonné de démonstration approvisionné |
| `APP_PASSWORD` | Mot de passe commun aux comptes de démonstration |
| `APP_EMPTY_USER` | Abonné sans aucune opération |
| `APP_LOW_BALANCE_USER` | Abonné dont le solde est inférieur à 20 000 XOF |
| `APP_OPERATOR_USER`, `APP_OPERATOR_PASSWORD` | Compte opérateur |
| `APP_DAILY_LIMIT_TEST` | `1` pour exécuter TRX-009 (plafond journalier) |
| `SLOW_MO` | Pause avant chaque action, en millisecondes |

Les mots de passe sont déclarés comme secrets (`env`) et lus par `cy.env()`, sans être journalisés ni envoyés au navigateur. Les autres valeurs sont publiques (`expose`) et lues par `Cypress.expose()`.

Un cas dont la configuration manque est ignoré, pas mis en échec. Les comptes créés pendant les tests reçoivent un mot de passe aléatoire, jamais écrit dans le code.

## Lancement

```bash
npm test                                             # les 46 cas, sans fenêtre
npm run test:headed                                  # navigateur visible
npx cypress run --browser chrome --spec 'cypress/e2e/transaction/**'
SLOW_MO=1000 npm run test:headed                     # ralenti pour suivre à l'écran
npm run open                                         # interface interactive de Cypress
```

Une capture est enregistrée dans `cypress/screenshots/` à chaque échec. La vidéo d'une spécification n'est conservée dans `cypress/videos/` que si l'un de ses cas échoue.

## Organisation

```
cypress/
  e2e/<fonctionnalité>/<IDENTIFIANT>.cy.js   un fichier par cas
  support/app.js                            préparation par l'API, connexion, utilitaires
  support/e2e.js                            commandes Testing Library et ralenti
cas-de-test.csv                             catalogue : étapes, résultat attendu, script
```

Les dossiers reprennent ceux de la suite Playwright : `acces`, `accueil`, `auth`, `historique`, `inscription`, `notifications`, `operateur-annulations`, `operateur-depots`, `profil` et `transaction`.

Chaque cas prépare ses propres données par l'API (comptes, dépôts, transferts). Aucun cas ne dépend d'un autre.

## Correspondance avec Playwright

| Playwright | Cypress |
| --- | --- |
| `page.getByRole(...)` | `cy.findByRole(...)` (`@testing-library/cypress`) |
| `expect(locator).toBeVisible()` | `.should('be.visible')` |
| `toHaveCount(0)` | `.should('not.exist')` |
| `expect(page).toHaveURL(...)` | `cy.location('pathname').should('eq', ...)` |
| `locator.fill(...)` | `.type(...)`, précédé de `.clear()` pour remplacer une valeur |
| `request.newContext()` | `cy.request()`, via la commande `cy.api()` |
| `expect.poll(...)` | `cy.pollUntil(...)` |
| `page.waitForResponse(...)` | `cy.intercept(...)` puis `cy.wait('@alias')` |
| `locator.press('Enter')` sur le curseur d'envoi | `.confirmWithKeyboard()` |

Cypress ne produit pas de vraies frappes clavier. Le curseur de confirmation de l'envoi accepte la touche Entrée, qui déclenche un clic sans pointeur (`detail = 0`). `confirmWithKeyboard()` reproduit cet événement.

## Cas conditionnel

TRX-009 vérifie le refus d'un transfert au-delà du plafond journalier. Il n'est exécuté que si `APP_DAILY_LIMIT_TEST=1` et que l'API applique `TRANSFER_DAILY_LIMIT=3000000`. Sinon, il est ignoré.

## Limitation des inscriptions

Une exécution complète crée environ 70 comptes. En développement, le simulateur limite les inscriptions à 100 par heure et par adresse. Si deux exécutions complètes se suivent de près, certains cas peuvent recevoir une réponse 429 sans que l'application soit en cause.
# automatisations-cypress
