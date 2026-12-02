const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const swaggerUi = require("swagger-ui-express");

const emailRoutes = require("./routes/emailRoutes");
const openapiDocument = require("./openapi.json");

dotenv.config();

const app = express();
// Default 5001: macOS AirPlay Receiver often uses 5000 and returns 403 to random HTTP traffic.
const PORT = process.env.PORT || 5001;

const normalizeOrigin = (origin) => origin.replace(/\/+$/, "");

const defaultAllowedOrigins = [
  "http://localhost:5173",
  "http://localhost:3000",
  "https://nikhil1120.github.io",
  "https://ai-email-generator-mqdy.onrender.com",
];

const allowedOrigins = new Set(defaultAllowedOrigins.map(normalizeOrigin));

if (process.env.CLIENT_URL) {
  process.env.CLIENT_URL.split(",").forEach((origin) => {
    const trimmed = origin.trim();
    if (trimmed) {
      allowedOrigins.add(normalizeOrigin(trimmed));
    }
  });
}

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.has(normalizeOrigin(origin))) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);
app.use(express.json());

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapiDocument, {
    customSiteTitle: "AI Email Generator — API docs",
  })
);

app.get("/api/health", (req, res) => {
  res.status(200).json({ message: "Server is running." });
});

app.use("/api", emailRoutes);

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({
    error: "Internal server error.",
    details:
      process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

app.listen(PORT, () => {
  console.log(`API server:    http://localhost:${PORT}`);
  console.log(`Swagger UI:    http://localhost:${PORT}/api-docs`);
  console.log(`Health check:  http://localhost:${PORT}/api/health`);
});
