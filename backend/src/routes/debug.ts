import { Router } from "express";

export const debugRouter = Router();

// La route /debug/error exposait stack trace, CWD et version Node
// (Information Disclosure). On la neutralise.
debugRouter.get("/error", (_req, res) => {
  res.status(404).json({ message: "Not found" });
});
