import "./env";
import fs from "node:fs";
import path from "node:path";
import cookieParser from "cookie-parser";
import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import helmet from "helmet";
import { apiError } from "./http";
import authRouter from "./routes/auth";
import clubsRouter from "./routes/clubs";
import myClubsRouter from "./routes/my-clubs";
import officerRouter from "./routes/officer";

const app = express();
const port = Number(process.env.API_PORT ?? process.env.PORT ?? 4000);
const isProduction =
  process.env.NODE_ENV === "production" || process.argv.includes("--prod");

app.use(
  helmet({
    contentSecurityPolicy: false,
  }),
);
app.use(cookieParser());
app.use(express.json({ limit: "1mb" }));

// Return consistent JSON API errors for malformed JSON payloads.
app.use(
  (error: unknown, _req: Request, res: Response, next: NextFunction): void => {
    if (
      error instanceof SyntaxError &&
      "status" in error &&
      (error as { status?: number }).status === 400
    ) {
      apiError(res, 400, "INVALID_JSON", "Request body must be valid JSON.");
      return;
    }
    next(error);
  },
);

app.get("/api/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/api/auth", authRouter);
app.use("/api/clubs", clubsRouter);
app.use("/api/my-clubs", myClubsRouter);
app.use("/api/officer", officerRouter);

app.use("/api", (_req, res) => {
  apiError(res, 404, "NOT_FOUND", "API endpoint not found.");
});

// Serve the built React SPA in production builds.
if (isProduction) {
  const clientDistDir = path.resolve(process.cwd(), "dist");
  const indexHtml = path.join(clientDistDir, "index.html");
  if (fs.existsSync(indexHtml)) {
    app.use(express.static(clientDistDir));
    app.get("/{*splat}", (_req, res) => {
      res.sendFile(indexHtml);
    });
  }
}

app.listen(port, () => {
  console.log(`CampusConnect API listening on http://localhost:${port}`);
});
