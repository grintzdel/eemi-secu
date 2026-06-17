import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const searchRouter = Router();

// Prisma paramètre la requête → injection SQL impossible.
// On limite aussi la recherche aux commandes de l'utilisateur (anti-IDOR).
searchRouter.get("/", requireAuth, async (req, res) => {
  const q = String(req.query.q ?? "").trim().slice(0, 100);
  if (q.length === 0) {
    res.json([]);
    return;
  }

  const ownership = req.user!.isAdmin ? {} : { userId: req.user!.id };

  const rows = await prisma.repairOrder.findMany({
    where: {
      ...ownership,
      OR: [
        { title: { contains: q } },
        { description: { contains: q } }
      ]
    },
    select: {
      id: true,
      title: true,
      description: true,
      status: true,
      totalPrice: true,
      vehicle: { select: { plateNumber: true } }
    },
    orderBy: { createdAt: "desc" },
    take: 50
  });

  res.json(rows);
});
