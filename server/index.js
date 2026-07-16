const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const cors = require("cors");

const { MemoryStore } = require("../shared/memoryStore");
const { edgeMiddleware } = require("./edgeMiddleware");

const PORT = process.env.PORT || 4000;

const app = express();
app.set("trust proxy", true);
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: "*" } });

const store = new MemoryStore();

const recentEvents = [];
const MAX_RECENT = 200;

function broadcastEvent(event) {
  recentEvents.push(event);
  if (recentEvents.length > MAX_RECENT) recentEvents.shift();
  io.emit("request-event", event);
}

app.use(edgeMiddleware(store, broadcastEvent));

// Demo origin: a fake login endpoint, the thing being protected.
app.post("/login", (req, res) => {
  res.json({ ok: true, message: "login accepted (demo origin)" });
});

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.get("/api/recent-events", (_req, res) => {
  res.json(recentEvents);
});

io.on("connection", (socket) => {
  socket.emit("bootstrap", recentEvents);
});

httpServer.listen(PORT, () => {
  console.log(`edge-sentinel local simulator listening on :${PORT}`);
});
