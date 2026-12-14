// Helpers partagés des cas Cypress, alignés sur ceux de la suite Playwright.
//
// Deux principes :
// 1. Les données de chaque cas sont préparées par l'API : chaque cas crée ses propres comptes.
// 2. Aucune URL, aucun identifiant, aucun mot de passe dans le code : tout vient de .env.

/** Libellé de devise affiché par l'application (le code ISO XOF est présenté en FCFA). */
export const DISPLAY_CURRENCY = { XOF: 'FCFA' };

function isConfigured(name) {
  return (Cypress.expose('CONFIGURED') ?? []).includes(name);
}

/** Vérifie que des variables sont renseignées. */
export function requireEnv(...names) {
  const missing = names.filter((name) => !isConfigured(name));
  if (missing.length) {
    throw new Error(`Variables d'environnement manquantes : ${missing.join(', ')}`);
  }
}

/** Valeur publique de la configuration (numéros, réglages). */
export function setting(name) {
  return Cypress.expose(name);
}

/** Ignore le cas quand la configuration manque (à appeler avec le contexte Mocha `this`). */
export function skipIfMissing(context, ...names) {
  if (names.some((name) => !isConfigured(name))) {
    context.skip();
  }
}

export function digitsOf(value) {
  return String(value).replace(/\D/g, '').slice(-10);
}

export function toE164(value) {
  return `+225${digitsOf(value)}`;
}

/** Numéro tel qu'affiché par l'application : « +225 07 12 34 56 78 ». */
export function displayPhone(value) {
  return `+225 ${digitsOf(value).replace(/(\d{2})(?=\d)/g, '$1 ')}`;
}

/** Numéro local ivoirien à 10 chiffres, unique à chaque exécution. */
export function randomLocalPhone() {
  const suffix = String(Math.floor(Math.random() * 1e8)).padStart(8, '0');
  return `07${suffix}`;
}

/** Mot de passe aléatoire des comptes créés par les cas (jamais écrit en dur). */
export function newPassword() {
  const bytes = crypto.getRandomValues(new Uint8Array(9));
  return `Qa-${Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')}!`;
}

/** Motif du solde affiché (Intl fr-FR), construit à partir du solde renvoyé par l'API. */
export function balancePattern(amount, currency) {
  const value = Number(amount);
  const formatted = new Intl.NumberFormat('fr-FR', {
    minimumFractionDigits: Number.isInteger(value) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(value);
  const groups = formatted.split(/\D+/).filter(Boolean);
  return new RegExp(`^${groups.join('[^\\d]+')}\\s*${currency}$`);
}

/** Filtre jQuery : éléments dont le texte correspond au motif (espaces insécables compris). */
export function withText(pattern) {
  return (_, element) => pattern.test(element.textContent.trim());
}

Cypress.Commands.add('api', (method, path, { token, body, idempotent } = {}) => {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  if (idempotent) headers['Idempotency-Key'] = crypto.randomUUID();
  return cy
    .request({ method, url: path, body, headers, failOnStatusCode: false, log: false })
    .then((response) => {
      if (response.status >= 400) {
        throw new Error(`${method} ${path} -> ${response.status} : ${JSON.stringify(response.body)}`);
      }
      return response.body;
    });
});

Cypress.Commands.add('apiLogin', (phone, password) =>
  cy
    .api('POST', '/api/v1/auth/token', { body: { phone_number: toE164(phone), password } })
    .then((body) => ({ access: body.access, refresh: body.refresh })),
);

Cypress.Commands.add('apiRegister', (options = {}) => {
  const user = {
    firstName: options.firstName ?? 'Qa',
    lastName: options.lastName ?? 'Auto',
    password: options.password ?? newPassword(),
    phone: options.phone ?? randomLocalPhone(),
  };
  user.e164 = toE164(user.phone);
  return cy
    .api('POST', '/api/v1/auth/register', {
      body: {
        phone_number: user.e164,
        password: user.password,
        first_name: user.firstName,
        last_name: user.lastName,
      },
    })
    .then(() => cy.apiLogin(user.phone, user.password))
    .then((tokens) => ({ ...user, ...tokens }));
});

/** Secret de la configuration, lu sans être journalisé. */
Cypress.Commands.add('secret', (name) =>
  cy.env([name], { log: false }).then((values) => values[name]),
);

/** Identifiants du compte de démonstration : abonné de référence ou opérateur. */
Cypress.Commands.add('credentials', (role = 'customer') => {
  if (role === 'operator') {
    requireEnv('APP_URL', 'APP_OPERATOR_USER', 'APP_OPERATOR_PASSWORD');
    return cy
      .secret('APP_OPERATOR_PASSWORD')
      .then((password) => ({ phone: setting('APP_OPERATOR_USER'), password }));
  }
  requireEnv('APP_URL', 'APP_USER', 'APP_PASSWORD');
  return cy.secret('APP_PASSWORD').then((password) => ({ phone: setting('APP_USER'), password }));
});

Cypress.Commands.add('operatorToken', () =>
  cy
    .credentials('operator')
    .then(({ phone, password }) => cy.apiLogin(phone, password))
    .then((tokens) => tokens.access),
);

Cypress.Commands.add('apiDeposit', (token, phone, amount) =>
  cy.api('POST', '/api/v1/operations/deposits', {
    token,
    idempotent: true,
    body: { phone_number: toE164(phone), amount: String(amount) },
  }),
);

Cypress.Commands.add('apiTransfer', (token, recipient, amount, description = 'Test QA') =>
  cy.api('POST', '/api/v1/transfers', {
    token,
    idempotent: true,
    body: { recipient_phone_number: toE164(recipient), amount: String(amount), description },
  }),
);

Cypress.Commands.add('apiWallet', (token) => cy.api('GET', '/api/v1/wallets/me', { token }));

Cypress.Commands.add('apiMovements', (token) =>
  cy
    .api('GET', '/api/v1/wallets/me/transactions?page_size=50', { token })
    .then((body) => body.results),
);

Cypress.Commands.add('apiNotifications', (token) =>
  cy.api('GET', '/api/v1/notifications?page_size=50', { token }).then((body) => body.results),
);

/** Crée un abonné, le crédite par un dépôt opérateur, renvoie le compte prêt à tester. */
Cypress.Commands.add('createFundedCustomer', (options = {}) => {
  const { balance = 20000, firstName = 'Qa', lastName = 'Auto' } = options;
  return cy.apiRegister({ firstName, lastName }).then((user) =>
    cy.operatorToken().then((operatorToken) =>
      cy
        .apiDeposit(operatorToken, user.phone, balance)
        .then(() => ({ ...user, operatorToken })),
    ),
  );
});

/** Répète une lecture jusqu'à ce que le prédicat soit vrai (équivalent de expect.poll). */
Cypress.Commands.add('pollUntil', (read, predicate, { timeout = 30_000, interval = 500 } = {}) => {
  const deadline = Date.now() + timeout;
  const attempt = () =>
    read().then((value) => {
      if (predicate(value)) return value;
      if (Date.now() > deadline) {
        throw new Error(`Condition non atteinte après ${timeout} ms : ${JSON.stringify(value)}`);
      }
      return cy.wait(interval, { log: false }).then(attempt);
    });
  return attempt();
});

/** Attend que les notifications de l'abonné contiennent les types demandés. */
Cypress.Commands.add('waitForNotifications', (token, types) =>
  cy.pollUntil(
    () => cy.apiNotifications(token),
    (notifications) => types.every((type) => notifications.some((n) => n.type === type)),
  ),
);

/** Connexion par l'écran de connexion ; s'arrête sur la page d'accueil du rôle. */
Cypress.Commands.add('uiLogin', (phone, password) => {
  cy.visit('/connexion');
  cy.get('input[name="phone"]').type(String(phone));
  cy.get('input[name="password"]').type(password, { log: false });
  cy.findByRole('button', { name: 'Se connecter' }).click();
  cy.location('pathname').should('not.eq', '/connexion');
});

Cypress.Commands.add('uiLoginWithEnv', (role = 'customer') =>
  cy.credentials(role).then(({ phone, password }) => cy.uiLogin(phone, password)),
);

/** Confirmation clavier du curseur d'envoi : clic sans pointeur (detail = 0), comme la touche Entrée. */
Cypress.Commands.add('confirmWithKeyboard', { prevSubject: 'element' }, (subject) =>
  cy
    .wrap(subject)
    .focus()
    .trigger('click', { eventConstructor: 'MouseEvent', detail: 0 }),
);
