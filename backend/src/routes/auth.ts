import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../lib/prisma.js";
import { signToken } from "../lib/auth.js";
import { requireAuth } from "../middleware/auth.js";

export const authRouter = Router();

const sanitize = <T extends { passwordHash?: string; internalNote?: string | null }>(user: T) => {
  const { passwordHash, internalNote, ...safe } = user;
  return safe;
};

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    res.status(400).json({ message: "Invalid credentials" });
    return;
  }

  const user = await prisma.user.findUnique({ where: { email } });

  // Réponse identique pour user inconnu OU mauvais mot de passe — empêche
  // l'énumération d'emails.
  const ok = user ? await bcrypt.compare(password, user.passwordHash) : false;
  if (!user || !ok) {
    res.status(401).json({ message: "Invalid credentials" });
    return;
  }

  const token = signToken({
    id: user.id,
    email: user.email,
    role: user.role,
    isAdmin: user.isAdmin
  });

  res.json({ token, user: sanitize(user) });
});

authRouter.post("/logout", (_req, res) => {
  res.json({ message: "Logged out" });
});

authRouter.get("/me", requireAuth, async (req, res) => {
  const user = await prisma.user.findUnique({ where: { id: req.user!.id } });
  if (!user) {
    res.status(404).json({ message: "User not found" });
    return;
  }
  res.json(sanitize(user));
});

// Whitelist stricte des champs modifiables : empêche le mass-assignment
// de `role`, `isAdmin`, `passwordHash`.
authRouter.put("/me", requireAuth, async (req, res) => {
  const { displayName, phone } = req.body ?? {};
  const data: Record<string, string> = {};
  if (typeof displayName === "string") data.displayName = displayName;
  if (typeof phone === "string") data.phone = phone;

  const user = await prisma.user.update({
    where: { id: req.user!.id },
    data
  });
  res.json(sanitize(user));
});
