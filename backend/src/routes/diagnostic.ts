import { execFile } from "node:child_process";
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

export const diagnosticRouter = Router();

// Whitelist stricte du host + execFile (pas exec) → pas d'interprétation
// par le shell, donc plus de command injection.
const HOST_REGEX = /^[a-zA-Z0-9._-]{1,253}$/;

diagnosticRouter.post("/ping", requireAuth, async (req, res) => {
  const host = String(req.body?.host ?? "");
  if (!HOST_REGEX.test(host)) {
    res.status(400).json({ message: "Invalid host" });
    return;
  }

  const args = process.platform === "win32" ? ["-n", "1", host] : ["-c", "1", host];

  execFile("ping", args, { timeout: 5000 }, (error, stdout) => {
    res.json({ ok: !error, output: stdout });
  });
});
