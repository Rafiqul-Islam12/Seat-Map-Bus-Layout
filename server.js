// =====================================================================
// File 3: server.js  —  Member 3 (REST API)
// Run: node server.js  ->  http://localhost:3003
//
//  GET    /api/seat-maps
//  GET    /api/seat-maps/:id
//  POST   /api/seat-maps                     {name, rows, cols, aisleCol, isTemplate}
//  PUT    /api/seat-maps/:id                 {name, isTemplate, cells:[{id,type,category}]}
//  DELETE /api/seat-maps/:id
//  POST   /api/seat-maps/:id/apply           {busIds:[1,2]}
//  GET    /api/buses
//  GET    /api/buses/:id/seat-map
//  GET    /api/trips
//  GET    /api/trips/:id/seat-map            (used by Group 4 / Group 10)
//  POST   /api/trips/:id/overrides           {cellId, reason}
//  DELETE /api/trips/:id/overrides/:cellId
// =====================================================================

const http = require("http");
const fs = require("fs");
const path = require("path");
const svc = require("./seatMapService");

const PORT = process.env.PORT || 3003;

const routes = [
  ["GET",    /^\/api\/seat-maps$/,                    () => svc.listSeatMaps()],
  ["GET",    /^\/api\/seat-maps\/(\d+)$/,             (p) => svc.getSeatMap(p[0])],
  ["POST",   /^\/api\/seat-maps$/,                    (p, b) => svc.createSeatMap(b)],
  ["PUT",    /^\/api\/seat-maps\/(\d+)$/,             (p, b) => svc.updateSeatMap(p[0], b)],
  ["DELETE", /^\/api\/seat-maps\/(\d+)$/,             (p) => svc.deleteSeatMap(p[0])],
  ["POST",   /^\/api\/seat-maps\/(\d+)\/apply$/,      (p, b) => svc.applyTemplate(p[0], b.busIds)],
  ["GET",    /^\/api\/buses$/,                        () => svc.listBuses()],
  ["GET",    /^\/api\/buses\/(\d+)\/seat-map$/,       (p) => svc.getBusSeatMap(p[0])],
  ["GET",    /^\/api\/trips$/,                        () => svc.listTrips()],
  ["GET",    /^\/api\/trips\/(\d+)\/seat-map$/,       (p) => svc.getTripSeatMap(p[0])],
  ["POST",   /^\/api\/trips\/(\d+)\/overrides$/,      (p, b) => svc.addOverride(p[0], b.cellId, b.reason)],
  ["DELETE", /^\/api\/trips\/(\d+)\/overrides\/(\d+)$/, (p) => svc.removeOverride(p[0], p[1])],
];

// ---------------------------------------------------------------------
// Helper function
// ---------------------------------------------------------------------
function sendJson(res, status, data) {
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET,POST,PUT,DELETE,OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve) => {
    let raw = "";
    req.on("data", (chunk) => (raw += chunk));
    req.on("end", () => {
      try { resolve(raw ? JSON.parse(raw) : {}); } catch { resolve({}); }
    });
  });
}

const STATIC_FILES = {
  "/": "index.html",
  "/index.html": "index.html",
  "/SeatMapView.jsx": "SeatMapView.jsx",
  "/SeatMapEditor.jsx": "SeatMapEditor.jsx",
};

function serveStatic(res, urlPath) {
  const file = STATIC_FILES[urlPath];
  if (!file) return false;
  const type = file.endsWith(".html") ? "text/html" : "text/babel";
  res.writeHead(200, { "Content-Type": type + "; charset=utf-8" });
  res.end(fs.readFileSync(path.join(__dirname, file)));
  return true;
}

// ---------------------------------------------------------------------
// Main server
// ---------------------------------------------------------------------
const server = http.createServer(async (req, res) => {
  const urlPath = req.url.split("?")[0];

  if (req.method === "OPTIONS") return sendJson(res, 204, {});
  if (req.method === "GET" && serveStatic(res, urlPath)) return;

  for (const [method, pattern, handler] of routes) {
    const match = urlPath.match(pattern);
    if (req.method === method && match) {
      try {
        const body = ["POST", "PUT"].includes(method) ? await readBody(req) : {};
        const result = handler(match.slice(1), body);
        return sendJson(res, method === "POST" ? 201 : 200, result);
      } catch (err) {
        return sendJson(res, err.status || 500, { error: err.message || "Server এ একটা সমস্যা হয়েছে, আবার চেষ্টা করুন।" });
      }
    }
  }
  sendJson(res, 404, { error: "এই API টা পাওয়া যায়নি।" });
});

server.listen(PORT, () => {
  console.log(`✅ Group 3 Seat Map server running: http://localhost:${PORT}`);
  console.log(`   API example:  http://localhost:${PORT}/api/seat-maps`);
});
