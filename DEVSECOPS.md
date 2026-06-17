# TP — Pipeline DevSecOps GarageHub

**Module :** Sécurité web avancée — Partie 4
**Auteur :** Mathis Oudin
**Date :** 2026-06-17

---

## 1. Présentation du pipeline

L'objectif est d'intégrer la sécurité **dès la phase de commit** (shift-left)
sur le projet GarageHub (Express + Vue 3 + Vite + Prisma), via un workflow
GitHub Actions qui exécute automatiquement quatre familles de contrôles sur
chaque push et chaque pull request :

| Phase | Contrôle | Outil | Bloquant |
|-------|----------|-------|----------|
| 2 | SCA (dépendances) | `npm audit --audit-level=high` | ✅ |
| 3 | SAST (code source) | Semgrep (`p/owasp-top-ten`, `p/javascript`, `p/typescript`, `p/nodejs`, `p/vue`, `p/secrets`) | ✅ |
| 4 | Secret Scanning | Gitleaks | ✅ |
| 5 | DAST (runtime) | OWASP ZAP Baseline | ⚠️ (artefact uniquement) |

Le pipeline complet se trouve dans `.github/workflows/security.yml`.

## 2. Organisation Git du projet

Deux branches reflètent l'avant / après :

- **`vulnerable`** — code initial avec failles volontaires.
- **`secure`** — mêmes routes durcies avec les corrections + tests de
  validation.

```
main (baseline)
├── vulnerable  ← failles + secrets exposés
└── secure      ← corrections + headers + bcrypt + RBAC
```

## 3. Failles ciblées (branche vulnerable)

| Domaine | Faille | Fichier |
|---------|--------|---------|
| Crypto | Password en clair, JWT secret hardcodé, faux `sk_live_…` / `AKIA…` | `backend/src/lib/auth.ts`, `backend/prisma/seed.ts` |
| AuthN | Renvoi du `passwordHash` au login, énumération d'emails | `backend/src/routes/auth.ts` |
| AuthZ | Mass-assignment sur `PUT /me` et `PUT /users/:id` (modif de `isAdmin`) | `backend/src/routes/auth.ts`, `users.ts` |
| BOLA / IDOR | Pas de check ownership sur `/users/:id`, `/vehicles/:id`, `/orders/:id` | `users.ts`, `vehicles.ts`, `orders.ts` |
| Injection | SQL injection via `prisma.$queryRawUnsafe` + concaténation | `backend/src/routes/search.ts` |
| Injection | Command injection via `exec(\`ping ${host}\`)` | `backend/src/routes/diagnostic.ts` |
| Info disclosure | Stack trace + CWD + version Node exposés | `backend/src/routes/debug.ts` |
| Info disclosure | Env / version / DB provider en clair | `backend/src/routes/config.ts` |
| Headers | Aucun CSP / HSTS / X-Frame-Options, CORS reflété (`origin: true`) | `backend/src/app.ts` |

## 4. Corrections appliquées (branche secure)

Voir le commit `fix(security): durcir les routes API et le pipeline d'auth`.

Résumé :

- **bcryptjs** pour le stockage et la vérification des mots de passe.
- **JWT_SECRET obligatoire** au boot (`throw` si absent) → plus de fallback
  hardcodé.
- **Sanitization** systématique des réponses (`passwordHash`, `internalNote`
  retirés).
- **Whitelist stricte** des champs autorisés en `PUT /me` et `PUT /users/:id`
  (anti mass-assignment).
- **Ownership check** sur chaque `:id` (anti IDOR/BOLA), avec réponse `404`
  plutôt que `403` pour ne pas trahir l'existence des ressources.
- **Prisma findMany** à la place de `$queryRawUnsafe` (anti SQL injection).
- **`execFile` + regex host** (anti command injection).
- **Routes `/debug/error` et `/config/public` réduites** au strict
  nécessaire.
- **Headers de sécurité** ajoutés : `Content-Security-Policy`,
  `Strict-Transport-Security`, `X-Frame-Options`, `X-Content-Type-Options`,
  `Referrer-Policy`. CORS basé sur une whitelist `CORS_ORIGINS`.

## 5. Résultats des scans (branche vulnerable)

### SCA — `npm audit`

Vue 3 + Vite ont une surface d'attaque dépendances réduite vs Next.js.
Aucune CVE high attendue à la baseline ; le job sert à attraper les régressions
ultérieures (ex. mise à jour `vite` ou `vue-router` avec une CVE notée high).

```
# audit attendu côté frontend (varie selon le lockfile généré)
found 0 vulnerabilities
```

Le backend n'a actuellement aucune CVE remontée par `npm audit`, mais le
pipeline reste utile pour détecter les futures CVE introduites.

### SAST — Semgrep (déclenchements attendus)

Avec `p/owasp-top-ten` + `p/javascript` + `p/typescript` + `p/nodejs` +
`p/vue` + `p/secrets`, les findings attendus sont au minimum :

- `nodejs-command-injection` sur `exec(\`ping ${host}\`)` (`diagnostic.ts`)
- `tainted-sql-string` sur `$queryRawUnsafe(... + q + ...)` (`search.ts`)
- `detected-generic-api-key` sur `STRIPE_SECRET_KEY = "sk_live_…"`
  (`lib/auth.ts`)
- `detected-aws-access-key-id` sur la fake key AKIA (`lib/auth.ts`)
- `vue-v-html` ou règle XSS équivalente sur `<div v-html="comment.content">`
  (`frontend/src/components/CommentList.vue`).

### Secret Scanning — Gitleaks

Détections attendues :

- `aws-access-token` sur `AKIAIOSFODNN7EXAMPLE`
- `stripe-secret-key` sur `sk_live_51N7VxZ…`

### DAST — OWASP ZAP Baseline

Sur l'API démarrée en CI, les alertes les plus probables :

| Alerte ZAP | Cause sur la branche vulnerable |
|------------|---------------------------------|
| Missing Content Security Policy | aucun header CSP |
| Missing X-Frame-Options | clickjacking possible |
| Missing Strict-Transport-Security | HSTS absent |
| Missing X-Content-Type-Options | MIME sniffing |
| CORS Misconfiguration | `origin: true` reflète tout |
| Information Disclosure | `/api/debug/error` renvoie stack trace |

Toutes ces alertes disparaissent sur la branche `secure` grâce aux headers
ajoutés et aux routes durcies.

## 6. Quality gates

Le pipeline **échoue** si l'un de ces contrôles renvoie un finding bloquant :

| Contrôle | Règle de blocage |
|----------|------------------|
| `npm audit` backend | dépendance ≥ `high` |
| `npm audit` frontend | dépendance ≥ `high` |
| Semgrep | finding `severity: ERROR` (auditOn: push) |
| Gitleaks | tout secret détecté |
| Tests unitaires (à venir) | au moins un test rouge |
| ZAP Baseline | rapport généré, mais `fail_action: false` — sert d'artefact à analyser manuellement |

Justification du choix `fail_action: false` sur ZAP : le baseline scan
remonte beaucoup d'alertes informatives (cache headers, etc.) qui n'ont pas
toutes la même criticité métier. Le rapport est conservé en artefact pour
revue.

## 7. Limites du pipeline

- **ZAP Baseline** ne crawle pas une API REST aussi efficacement qu'une SPA
  HTML — il faudrait passer en mode `zap-api-scan.py` avec un OpenAPI pour
  les détections approfondies.
- **Semgrep `p/owasp-top-ten`** détecte les patterns connus mais pas la
  **logique métier** (par ex. l'IDOR `/orders/:id` n'est pas détecté
  automatiquement — il l'est en code review sécurité).
- **`npm audit`** ne couvre que les CVE référencées par le registre npm.
  Pour aller plus loin : Snyk, OSV-Scanner, Dependabot.
- **Pas de threat modeling formel** dans le pipeline — le DFD et la grille
  STRIDE doivent rester un livrable amont (cf. §10 du cours).
- **Pas de SBOM exporté** dans ce TP — pour aller plus loin :
  `npm sbom --sbom-format=cyclonedx` ou `syft`.

## 8. Comment exécuter le pipeline

### En local (sans GitHub)

```bash
# SCA
(cd backend && npm audit --audit-level=high)
(cd frontend && npm audit --audit-level=high)

# SAST (via Docker, sans installer Semgrep)
docker run --rm -v "$PWD:/src" semgrep/semgrep \
  semgrep --config p/owasp-top-ten --config p/secrets --config p/nodejs /src

# Secret scanning (via Docker)
docker run --rm -v "$PWD:/repo" zricethezav/gitleaks:latest \
  detect --source /repo --verbose

# DAST (backend doit tourner sur :4000)
(cd backend && npm run db:reset && npm run dev) &
npx wait-on http://localhost:4000/api/health
docker run --rm -t -v "$PWD:/zap/wrk" owasp/zap2docker-stable \
  zap-baseline.py -t http://host.docker.internal:4000 -r zap-report.html
```

### Sur GitHub

Pousser sur `main`, `vulnerable` ou `secure`, ou ouvrir une PR :

1. Le job `security-checks` exécute SCA + SAST + Gitleaks.
2. Si tout passe, le job `dast` lance le backend et exécute ZAP Baseline.
3. Les rapports sont disponibles dans **Actions → run → Artifacts**.

## 9. Checklist DevSecOps du TP

- [x] Branches `vulnerable` et `secure` existent
- [x] SAST intégré (Semgrep)
- [x] SCA intégré (npm audit backend + frontend)
- [x] Secret scanning intégré (Gitleaks)
- [x] DAST intégré (OWASP ZAP Baseline)
- [x] Pipeline visible dans `.github/workflows/security.yml`
- [x] Quality gates configurés (`audit-level=high`, `auditOn: push`)
- [x] Corrections justifiées (commit `fix(security): …`)
- [x] Résultats présentables (cf. §5)
- [x] Limites du pipeline expliquées (cf. §7)
