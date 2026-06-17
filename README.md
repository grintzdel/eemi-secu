# GarageHub

GarageHub est une mini-plateforme SaaS de gestion de véhicules et d'interventions garage.

L'application contient un frontend Next.js et une API Express séparée.

## Prérequis

- Node.js 20+
- npm

## Installation

Depuis la racine du projet:

```bash
npm install
npm run install:all
```

## Configuration

Backend:

```bash
cd backend
copy .env.example .env
```

Frontend:

```bash
cd frontend
copy .env.example .env.local
```

Variables principales:

```bash
NEXT_PUBLIC_API_URL=http://localhost:4000
DATABASE_URL="file:./dev.db"
PORT=4000
```

## Base de données

Depuis la racine:

```bash
npm run db:push
npm run db:seed
```

Pour réinitialiser:

```bash
npm run db:reset
```

## Run

Lancer le backend et le frontend ensemble:

```bash
npm run dev
```

Lancer séparément:

```bash
npm run dev:backend
npm run dev:frontend
```

Frontend: http://localhost:3000  
Backend: http://localhost:4000

## Comptes de test

- user1@test.local / Password123!
- user2@test.local / Password123!
- admin@test.local / Admin123!

## Fonctionnalités

- Connexion et déconnexion
- Tableau de bord
- Consultation et modification du profil
- Consultation des véhicules
- Consultation du détail d'un véhicule
- Consultation des interventions
- Consultation du détail d'une intervention
- Ajout de commentaires sur une intervention
- Recherche d'interventions
- Outil de diagnostic réseau
- Consultation administrateur des utilisateurs
- Consultation administrateur des interventions de tous les clients
