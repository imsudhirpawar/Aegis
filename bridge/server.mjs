import { createServer } from "node:http";

const port = Number(process.env.AEGIS_BRIDGE_PORT ?? 8787);
const clients = new Set();
let latestTick = null;

const json = (response, status, value) => {
  response.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
  });
  response.end(JSON.stringify(value));
};

const broadcast = (event, payload) => {
  const message = `event: ${event}\ndata: ${JSON.stringify(payload)}\n\n`;
  for (const client of clients) client.write(message);
};

const server = createServer((request, response) => {
  const url = new URL(request.url ?? "/", `http://${request.headers.host}`);

  if (request.method === "OPTIONS") {
    response.writeHead(204, {
      "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type",
    });
    return response.end();
  }

  if (request.method === "GET" && url.pathname === "/health") {
    return json(response, 200, { ok: true, source: latestTick ? "mt5" : "waiting-for-mt5" });
  }

  if (request.method === "GET" && url.pathname === "/api/market/snapshot") {
    return json(response, 200, { tick: latestTick });
  }

  if (request.method === "GET" && url.pathname === "/events") {
    response.writeHead(200, {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache, no-transform",
      Connection: "keep-alive",
      "Access-Control-Allow-Origin": "http://127.0.0.1:5173",
    });
    response.write("retry: 1500\n\n");
    if (latestTick) response.write(`event: tick\ndata: ${JSON.stringify(latestTick)}\n\n`);
    clients.add(response);
    request.on("close", () => clients.delete(response));
    return;
  }

  if (request.method === "POST" && url.pathname === "/ingest/mt5/tick") {
    let body = "";
    request.setEncoding("utf8");
    request.on("data", (chunk) => {
      body += chunk;
      if (body.length > 12_000) request.destroy();
    });
    request.on("end", () => {
      try {
        const payload = JSON.parse(body);
        const symbol = String(payload.symbol ?? "").toUpperCase();
        const bid = Number(payload.bid);
        const ask = Number(payload.ask);
        if (!symbol.includes("XAUUSD") || !Number.isFinite(bid) || !Number.isFinite(ask)) {
          return json(response, 422, { error: "Expected a valid XAUUSD tick with bid and ask." });
        }
        latestTick = {
          symbol,
          bid,
          ask,
          last: Number.isFinite(Number(payload.last)) ? Number(payload.last) : undefined,
          volume: Number.isFinite(Number(payload.volume)) ? Number(payload.volume) : undefined,
          time: payload.time ?? new Date().toISOString(),
        };
        broadcast("tick", latestTick);
        return json(response, 202, { accepted: true });
      } catch {
        return json(response, 400, { error: "Request body must be valid JSON." });
      }
    });
    return;
  }

  return json(response, 404, { error: "Not found" });
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Aegis MT5 bridge listening at http://127.0.0.1:${port}`);
});
