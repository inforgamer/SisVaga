import express, { type ErrorRequestHandler } from "express";
import router from "./routes.js";

const app = express();
app.use(express.json({ limit: "10kb" }));
app.use((req, _res, next) => {
  if (req.method === "POST") console.log(`${new Date().toISOString()} POST ${req.path} ${JSON.stringify(req.body)}`);
  next();
});

app.get("/api/health", (_req, res) => res.json({ ok: true }));
app.use("/api", router);

const onError: ErrorRequestHandler = (err, _req, res, _next) => {
  console.error(err);
  // malformed JSON from a device arrives here as a 400 from express.json
  res.status(err.status ?? 500).json({ error: err.status === 400 ? "JSON inválido" : "erro interno" });
};
app.use(onError);

const PORT = Number(process.env.PORT ?? 3001);
// no host = all interfaces, IPv4 and IPv6, so localhost, the LAN ESP32 and a tunnel all reach it
app.listen(PORT, () => console.log(`SISVAGA API em http://localhost:${PORT}`));
