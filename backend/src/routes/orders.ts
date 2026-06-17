import { Router } from "express";
import { prisma } from "../lib/prisma.js";
import { requireAuth } from "../middleware/auth.js";

export const ordersRouter = Router();

ordersRouter.get("/", requireAuth, async (req, res) => {
  const orders = await prisma.repairOrder.findMany({
    where: req.user!.isAdmin ? undefined : { userId: req.user!.id },
    include: {
      user: true,
      vehicle: true,
      comments: { include: { user: true }, orderBy: { createdAt: "asc" } }
    },
    orderBy: { createdAt: "desc" }
  });
  res.json(orders);
});

// Check ownership avant d'exposer le détail (anti-IDOR / BOLA).
ordersRouter.get("/:id", requireAuth, async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const order = await prisma.repairOrder.findUnique({
    where: { id },
    include: {
      user: true,
      vehicle: true,
      comments: { include: { user: true }, orderBy: { createdAt: "asc" } }
    }
  });
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  if (order.userId !== req.user!.id && !req.user!.isAdmin) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  res.json(order);
});

ordersRouter.post("/:id/comments", requireAuth, async (req, res) => {
  const orderId = Number(req.params.id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    res.status(400).json({ message: "Invalid id" });
    return;
  }
  const content = req.body?.content;
  if (typeof content !== "string" || content.trim().length === 0 || content.length > 2000) {
    res.status(400).json({ message: "Invalid content" });
    return;
  }

  // Empêche de commenter une commande qui ne nous appartient pas.
  const order = await prisma.repairOrder.findUnique({ where: { id: orderId } });
  if (!order) {
    res.status(404).json({ message: "Order not found" });
    return;
  }
  if (order.userId !== req.user!.id && !req.user!.isAdmin) {
    res.status(404).json({ message: "Order not found" });
    return;
  }

  const comment = await prisma.comment.create({
    data: {
      orderId,
      userId: req.user!.id,
      content
    },
    include: { user: true }
  });
  res.status(201).json(comment);
});
