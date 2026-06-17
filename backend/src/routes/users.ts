import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const usersRouter = Router();

const sanitize = <T extends { passwordHash?: string; internalNote?: string | null }>(user: T) => {
  const { passwordHash, internalNote, ...safe } = user;
  return safe;
};

// Liste réservée aux admins — évite la fuite massive de PII.
usersRouter.get("/", requireAuth, async (req, res) => {
  if (!req.user!.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }
  const users = await prisma.user.findMany({
    orderBy: { createdAt: "desc" }
  });
  res.json(users.map(sanitize));
});

// Détail d'un user : autorisé uniquement à soi-même ou à un admin (anti-IDOR).
usersRouter.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (id !== req.user!.id && !req.user!.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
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
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json(sanitize(user));
});

// Update : ownership + whitelist des champs.
usersRouter.put("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  if (id !== req.user!.id && !req.user!.isAdmin) {
    res.status(403).json({ message: "Forbidden" });
    return;
  }

  const { displayName, phone } = req.body ?? {};
  const data: Record<string, string> = {};
  if (typeof displayName === "string") data.displayName = displayName;
  if (typeof phone === "string") data.phone = phone;

  const user = await prisma.user.update({ where: { id }, data });
  res.json(sanitize(user));
});
