import type { Request, Response } from "express";

// Server -> client push only; all writes go through REST, so SSE is enough (no Socket.IO).
const clients = new Set<Response>();

export function sseHandler(req: Request, res: Response) {
  res.set({ "Content-Type": "text/event-stream", "Cache-Control": "no-cache", Connection: "keep-alive" });
  res.flushHeaders();
  res.write("retry: 2000\n\n");
  clients.add(res);
  // comment line keeps proxies from closing an idle stream
  const ping = setInterval(() => res.write(": ping\n\n"), 25_000);
  req.on("close", () => {
    clearInterval(ping);
    clients.delete(res);
  });
}

export function broadcast(event: object) {
  const data = `data: ${JSON.stringify(event)}\n\n`;
  for (const c of clients) c.write(data);
}
