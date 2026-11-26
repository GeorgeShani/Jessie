import type { NextFunction, Request, Response } from "express";

// Logs every request once its response has been sent.
export function logger(req: Request, res: Response, next: NextFunction) {
  if (process.env.NODE_ENV === "test") return next(); // quiet while testing
  const start = performance.now();
  res.on("finish", () => {
    const ms = (performance.now() - start).toFixed(1);
    console.log(
      `${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms} ms)`,
    );
  });
  next();
}
