import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { sanitizeUser } from "../lib/sanitize.js";
import { requireAuth } from "../middleware/auth.js";

export const usersRouter = Router();

// Liste réservée aux admins — évite la fuite massive de PII.
usersRouter.get("/", requireAuth, async (req, res) => {
  if (!req.user!.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" }
  });
  res.json(users.map(sanitizeUser));
});

// Détail d'un user : autorisé uniquement à soi-même ou à un admin (anti-IDOR).
// On retourne 404 plutôt que 403 pour aligner avec vehicles/orders et ne pas
// révéler l'existence d'un ID.
usersRouter.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (id !== req.user!.id && !req.user!.isAdmin) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      vehicles: true,
      orders: { include: { vehicle: true } }
    }
  });
  if (!user) {
    res.status(404).json({ message: "Not found" });
    return;
  }
  res.json(sanitizeUser(user));
});

// Update : ownership + whitelist des champs.
usersRouter.put("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (id !== req.user!.id && !req.user!.isAdmin) {
    res.status(404).json({ message: "Not found" });
    return;
  }

  const { displayName, phone } = req.body ?? {};
  const data: Record<string, string> = {};
  if (typeof displayName === "string") data.displayName = displayName;
  if (typeof phone === "string") data.phone = phone;

  const user = await prisma.user.update({ where: { id }, data });
  res.json(sanitizeUser(user));
});
