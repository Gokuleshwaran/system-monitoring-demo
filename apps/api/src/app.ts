import express, { type Express } from "express";

/** Phase 0 placeholder: health endpoint only. Feature routes arrive in later phases. */
export function createApp(): Express {
  const app = express();
  app.disable("x-powered-by");
  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });
  return app;
}
