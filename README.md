# GarageHub — Application vulnérable, sécurisation et pipeline DevSecOps

Projet d'évaluation du module **Sécurité web avancée** (EEMI).
Mini-plateforme SaaS de gestion d'un garage automobile, livrée en deux versions dans le même dépôt Git :

- branche **`vulnerable`** — application volontairement criblée de **11 vulnérabilités** (6 catégories OWASP obligatoires + 5 bonus), toutes exploitables localement et documentées.
- branche **`secure`** — application corrigée à la racine + pipeline DevSecOps complète (SAST, SCA, secret scanning, DAST).

📄 **Rapport d'audit complet :** [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md)
📸 **Preuves d'exploitation :** [`screenshots/`](screenshots/)
🛠 **Pipeline CI/CD :** [`.github/workflows/security.yml`](.github/workflows/security.yml) + [`DEVSECOPS.md`](DEVSECOPS.md)

---

## Stack technique

| Couche       | Technologie                              |
| ------------ | ---------------------------------------- |
| Frontend     | Vue 3 + Vite + TypeScript + Tailwind     |
| API          | Express 5 + TypeScript (ESM)             |
| Persistance  | Prisma ORM + SQLite                      |
| Auth         | JWT (HS256) + bcrypt (sur `secure`)      |
| CI/CD        | GitHub Actions                           |

## Prérequis

- Node.js 20+
- npm
- (optionnel) `jq` pour les scripts curl dans `screenshots/replay.sh`

## Installation

```bash
git clone <repo-url> projet-secu-web
cd projet-secu-web
npm install
npm run install:all
```

## Configuration

### Backend

```bash
cp backend/.env.example backend/.env
```

Variables :

```bash
DATABASE_URL="file:./dev.db"
PORT=4000
# Branche secure UNIQUEMENT : OBLIGATOIRES (l'app refuse de démarrer sinon)
JWT_SECRET=change-me-to-a-long-random-string
CORS_ORIGINS=http://localhost:3000
```

### Frontend

```bash
cp frontend/.env.example frontend/.env.local
```

```bash
VITE_API_URL=http://localhost:4000
```

## Base de données

```bash
npm run db:push     # crée le schéma SQLite
npm run db:seed     # insère comptes + véhicules + ordres de test
npm run db:reset    # reset complet
```

## Lancement

```bash
npm run dev         # backend (:4000) + frontend (:3000)
```

Lancement séparé :

```bash
npm run dev:backend
npm run dev:frontend
```

- Frontend : http://localhost:3000
- Backend  : http://localhost:4000
- Health   : http://localhost:4000/api/health

## Comptes de test

| Email              | Mot de passe   | Rôle  |
| ------------------ | -------------- | ----- |
| `user1@test.local` | `Password123!` | user  |
| `user2@test.local` | `Password123!` | user  |
| `admin@test.local` | `Admin123!`    | admin |

## Travailler avec les branches

```bash
git branch -a
# * secure        ← version corrigée (par défaut)
#   vulnerable    ← version vulnérable
#   main          ← baseline initiale
```

### Tester la version vulnérable

```bash
git checkout vulnerable
npm run install:all
npm run db:reset && npm run dev
```

Puis rejouer les attaques :

```bash
bash screenshots/replay.sh
```

ou cibler une faille spécifique :

```bash
# V3 — SQL Injection (exfiltration de la table User)
TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user1@test.local","password":"Password123!"}' | jq -r .token)

curl -G --data-urlencode \
  "q=' UNION SELECT id, email, passwordHash, role, '0', null FROM User -- " \
  http://localhost:4000/api/search \
  -H "Authorization: Bearer $TOKEN"
```

### Tester la version sécurisée

```bash
git checkout secure
npm run install:all
npm run db:reset && npm run dev
bash screenshots/replay.sh
```

Les mêmes payloads renvoient désormais `400 / 403 / 404 / 429` selon la faille.

## Fonctionnalités métier

| Surface                       | Description                                                          |
| ----------------------------- | -------------------------------------------------------------------- |
| `POST /api/auth/login`        | Authentification (JWT)                                               |
| `GET / PUT /api/auth/me`      | Consultation / modification du profil                                |
| `GET /api/users(/:id)`        | Liste / détail des utilisateurs (admin)                              |
| `PUT /api/users/:id`          | Mise à jour utilisateur                                              |
| `GET /api/vehicles(/:id)`     | Liste / détail des véhicules                                         |
| `GET /api/orders(/:id)`       | Liste / détail des ordres de réparation                              |
| `POST /api/orders/:id/comments` | Ajout de commentaire sur un ordre                                  |
| `GET /api/search?q=`          | Recherche d'interventions                                            |
| `POST /api/diagnostic/ping`   | Outil de diagnostic réseau (ping)                                    |
| `GET /api/config/public`      | Configuration publique                                               |
| `GET /api/debug/error`        | (vulnerable uniquement) endpoint de debug volontairement exposé      |

## Vulnérabilités couvertes

| #   | Vulnérabilité                          | Catégorie OWASP                    |
| --- | -------------------------------------- | ---------------------------------- |
| V1  | IDOR sur les ordres                    | A01 Broken Access Control          |
| V2  | Broken Access Control sur les users    | A01 / API1:2023                    |
| V3  | SQL Injection (raw query)              | A03 Injection / API8:2023          |
| V4  | Command Injection                      | A03 Injection                      |
| V5  | XSS Stocké (commentaires)              | A03 Injection                      |
| V6  | Authentification faible                | A07 / API2:2023                    |
| V7  | Mass Assignment / privilege escalation | A01 / API6:2023                    |
| V8  | Information Disclosure                 | A05 Misconfiguration               |
| V9  | JWT mal sécurisé + secrets en dur      | A02 Crypto Failures + A05          |
| V10 | CORS dangereux                         | A05 Misconfiguration               |
| V11 | Token en `localStorage`                | A07                                |

Le détail complet (cause, exploit, impact, correction, validation) est dans [`SECURITY_AUDIT.md`](SECURITY_AUDIT.md).

## Pipeline DevSecOps

`.github/workflows/security.yml` — déclenchée automatiquement sur `push` et `pull_request` :

| Job              | Outil                       | Bloquant |
| ---------------- | --------------------------- | -------- |
| SCA              | `npm audit --audit-level=high` | ✅    |
| SAST             | Semgrep (OWASP, Node, Vue)  | ✅       |
| Secret scanning  | Gitleaks                    | ✅       |
| Dependency review | GitHub action (PR only)    | ✅       |
| DAST             | OWASP ZAP Baseline          | artefact |
| Summary          | Step Summary GitHub Actions | —        |

- Sur `vulnerable` → **CI rouge** (résultat attendu, la sécurité bloque l'intégration de code vulnérable).
- Sur `secure` → **CI verte**.

Détails dans [`DEVSECOPS.md`](DEVSECOPS.md).

## Avertissement

Cette application contient des vulnérabilités **volontaires et activement exploitables**. Elle est conçue pour un usage **strictement local** dans un cadre pédagogique. Ne jamais la déployer sur Internet, même temporairement.
