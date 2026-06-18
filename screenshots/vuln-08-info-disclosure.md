# VULN-08 — Information Disclosure (stack trace + config)

**Endpoints :** `GET /api/debug/error`, `GET /api/config/public`, retour d'erreur du middleware d'auth
**Fichiers vulnérables :** `backend/src/routes/debug.ts`, `backend/src/routes/config.ts`, `backend/src/middleware/auth.ts`

## A. Stack trace via `/api/debug/error`

### Requête (aucun token requis)

```http
GET /api/debug/error HTTP/1.1
Host: localhost:4000
```

```bash
curl -i http://localhost:4000/api/debug/error
```

### Réponse vulnérable

```http
HTTP/1.1 500 Internal Server Error
Content-Type: application/json

{
  "name": "Error",
  "message": "GarageHub debug route failure",
  "stack": "Error: GarageHub debug route failure\n    at /Users/maoudin/Desktop/Developer/eemi/cours/secu/projet-secu-web/backend/src/routes/debug.ts:6:11\n    at Layer.handle [as handle_request] (/Users/maoudin/Desktop/Developer/eemi/cours/secu/projet-secu-web/backend/node_modules/express/lib/router/layer.js:95:5)\n    at next (...)\n    ...",
  "cwd": "/Users/maoudin/Desktop/Developer/eemi/cours/secu/projet-secu-web/backend",
  "node": "v20.11.1"
}
```

→ Path absolu disque, version Node, structure interne révélés.

## B. Config interne via `/api/config/public`

```bash
curl -i http://localhost:4000/api/config/public
```

### Réponse vulnérable

```http
HTTP/1.1 200 OK

{
  "appName": "GarageHub",
  "environment": "development",
  "debug": true,
  "authMode": "jwt",
  "tokenStorage": "localStorage",
  "version": "1.0.0",
  "databaseProvider": "sqlite",
  "apiBaseUrl": "http://localhost:4000"
}
```

→ `tokenStorage: "localStorage"` confirme le vecteur XSS+localStorage. `databaseProvider: "sqlite"` guide les payloads d'injection.

## C. Détail d'erreur dans le middleware d'auth

```bash
curl -i http://localhost:4000/api/auth/me \
  -H 'Authorization: Bearer THIS_IS_NOT_A_JWT'
```

### Réponse vulnérable

```http
HTTP/1.1 401 Unauthorized

{
  "message": "Invalid token",
  "detail": "JsonWebTokenError: jwt malformed"
}
```

```bash
# token JWT valide mais expiré
curl -i http://localhost:4000/api/auth/me \
  -H 'Authorization: Bearer eyJhbGciOiJIUzI1NiIs...expired...'
```

```http
HTTP/1.1 401 Unauthorized

{
  "message": "Invalid token",
  "detail": "TokenExpiredError: jwt expired"
}
```

→ L'attaquant distingue "malformé" / "expiré" / "signature invalide" — informe sur ses prochaines tentatives.

## Réponse sécurisée (branche `secure`)

```bash
curl -i http://localhost:4000/api/debug/error
# → 404 Not Found  { "message": "Not found" }

curl http://localhost:4000/api/config/public
# → { "appName": "GarageHub", "authMode": "jwt" }

curl -i http://localhost:4000/api/auth/me -H 'Authorization: Bearer bad'
# → 401  { "message": "Invalid token" }   (pas de "detail")
```

De plus, le error handler global retourne `500 { "message": "Internal error" }` quelle que soit l'erreur (la stack reste loggée serveur-side seulement). `app.disable("x-powered-by")` retire le header `X-Powered-By: Express`.

## Capture (optionnel)

> `screenshots/vuln-08-stack-trace.png`, `screenshots/vuln-08-config-leak.png`.
