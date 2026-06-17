import { Router } from "express";

export const configRouter = Router();

// Plus de détails internes (env, debug flag, DB provider, version) exposés.
// On garde uniquement ce dont le front a vraiment besoin.
configRouter.get("/public", (_req, res) => {
  res.json({
    appName: "GarageHub",
    authMode: "jwt"
  });
});
