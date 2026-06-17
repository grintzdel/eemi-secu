import express, { type NextFunction, type Request, type Response } from "express";
import cors from "cors";
import helmet from "helmet";
import { authRouter } from "./routes/auth.js";
import { usersRouter } from "./routes/users.js";
import { vehiclesRouter } from "./routes/vehicles.js";
import { ordersRouter } from "./routes/orders.js";
import { searchRouter } from "./routes/search.js";
import { diagnosticRouter } from "./routes/diagnostic.js";
import { debugRouter } from "./routes/debug.js";
import { configRouter } from "./routes/config.js";

export const app = express();

// CORS strict : on ne reflète plus n'importe quel Origin.
const allowedOrigins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
  .split(",")
  .map((s) => s.trim());

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);

// Helmet applique CSP / HSTS / X-Frame-Options / X-Content-Type-Options /
// Referrer-Policy / Cross-Origin-* avec des defaults à jour vs OWASP.
// Plus simple et plus exhaustif que notre middleware custom précédent.
app.use(
  helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'none'"],
        frameAncestors: ["'none'"],
        baseUri: ["'none'"]
      }
    },
    strictTransportSecurity: {
      maxAge: 31536000,
      includeSubDomains: true
    },
    referrerPolicy: { policy: "no-referrer" }
  })
);

app.disable("x-powered-by");
app.use(express.json({ limit: "100kb" }));

app.get("/api/health", (_req, res) => {
  res.json({ ok: true, service: "garagehub-api" });
});

app.use("/api/auth", authRouter);
app.use("/api/users", usersRouter);
app.use("/api/vehicles", vehiclesRouter);
app.use("/api/orders", ordersRouter);
app.use("/api/search", searchRouter);
app.use("/api/diagnostic", diagnosticRouter);
app.use("/api/debug", debugRouter);
app.use("/api/config", configRouter);

// Handler global — intercepte toute exception non catchée avant que la
// stack par défaut d'Express ne fuite (cwd, ligne, version Node).
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use((err: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error("[error]", err);
  res.status(500).json({ message: "Internal error" });
});
