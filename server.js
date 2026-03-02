const express = require(“express”);
const cors = require(“cors”);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: “*” }));
app.use(express.json());

// ── Health check ──────────────────────────────────────
app.get(”/”, (_, res) => {
res.json({ status: “✅ Swing Scanner Proxy running”, time: new Date().toISOString() });
});

// ── Generic Upstox proxy ──────────────────────────────
// The app sends: GET /proxy?path=/market-quote/ltp?instrument_key=…
// Proxy forwards to: https://api.upstox.com/v2{path}
app.get(”/proxy”, async (req, res) => {
const path = req.query.path;
const token = req.headers[“authorization”];

if (!path) return res.status(400).json({ error: “Missing path param” });
if (!token) return res.status(401).json({ error: “Missing Authorization header” });

const url = `https://api.upstox.com/v2${path}`;
console.log(`→ Proxying: ${url}`);

try {
const response = await fetch(url, {
headers: {
Authorization: token,
Accept: “application/json”,
},
});
const text = await response.text();
try {
res.status(response.status).json(JSON.parse(text));
} catch {
res.status(response.status).send(text);
}
} catch (err) {
console.error(“Proxy error:”, err.message);
res.status(500).json({ error: err.message });
}
});

app.listen(PORT, () =>
console.log(`✅ Proxy running on port ${PORT}`)
);
