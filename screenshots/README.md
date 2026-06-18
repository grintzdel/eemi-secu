# Captures et preuves d'exploitation

Ce dossier contient une fiche par vulnérabilité documentée dans `SECURITY_AUDIT.md`. Chaque fiche fournit :

- **Setup** — pré-requis (compte / token / état initial).
- **Requête HTTP brute** — directement rejouable dans Burp Repeater, le VS Code REST Client, Postman, ou via `curl`.
- **Payload** — chaîne exacte à injecter.
- **Réponse vulnérable** — sortie observée sur la branche `vulnerable` (status code + JSON / HTML).
- **Réponse secure** — sortie observée sur la branche `secure` (preuve que la correction tient).
- **Capture (optionnel)** — emplacement où ajouter une capture Burp / navigateur si souhaité.

> **Pourquoi des fichiers `.md` plutôt que des PNG ?**
> Le sujet accepte `capture Burp Suite **ou** navigateur` — fournir la requête / payload / réponse en clair les rend rejouables, diffables, et plus utiles qu'une capture seule. Si tu veux ajouter des screenshots PNG, dépose-les ici (`screenshots/vuln-XX-*.png`) et référence-les dans la fiche correspondante.

## Comment rejouer une faille

### Prérequis

```bash
git checkout vulnerable
npm run install:all && npm run db:reset && npm run dev
```

Backend sur `http://localhost:4000`, frontend sur `http://localhost:3000`.

### Récupérer un token de test

```bash
# token user1
USER1_TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"user1@test.local","password":"Password123!"}' | jq -r .token)

# token admin
ADMIN_TOKEN=$(curl -s -X POST http://localhost:4000/api/auth/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"admin@test.local","password":"Admin123!"}' | jq -r .token)
```

(Sur la branche `secure`, les mêmes credentials fonctionnent — les passwords sont rehashés en bcrypt par le seed `secure`.)

### Rejouer toutes les attaques d'un coup

```bash
bash screenshots/replay.sh
```

## Index

| #   | Fiche                                                            | Endpoint                                 |
| --- | ---------------------------------------------------------------- | ---------------------------------------- |
| V1  | [vuln-01-idor.md](vuln-01-idor.md)                               | `GET /api/orders/:id`                    |
| V2  | [vuln-02-broken-access-control.md](vuln-02-broken-access-control.md) | `GET/PUT /api/users/:id`             |
| V3  | [vuln-03-sql-injection.md](vuln-03-sql-injection.md)             | `GET /api/search?q=`                     |
| V4  | [vuln-04-command-injection.md](vuln-04-command-injection.md)     | `POST /api/diagnostic/ping`              |
| V5  | [vuln-05-xss-stored.md](vuln-05-xss-stored.md)                   | commentaires d'ordre                     |
| V6  | [vuln-06-auth-weak.md](vuln-06-auth-weak.md)                     | `POST /api/auth/login`                   |
| V7  | [vuln-07-mass-assignment.md](vuln-07-mass-assignment.md)         | `PUT /api/auth/me`                       |
| V8  | [vuln-08-info-disclosure.md](vuln-08-info-disclosure.md)         | `GET /api/debug/error`, `/api/config/public` |
| V9  | [vuln-09-jwt-secrets.md](vuln-09-jwt-secrets.md)                 | `backend/src/lib/auth.ts`                |
| V10 | [vuln-10-cors.md](vuln-10-cors.md)                               | tous endpoints                           |
| V11 | [vuln-11-localstorage.md](vuln-11-localstorage.md)               | `frontend/src/lib/auth.ts`               |
