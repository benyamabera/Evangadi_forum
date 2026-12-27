import express from "express";
import { db } from "./db/config.js";
import { mainRouter } from "./src/api/routes.js";
import { errorHandler } from "./src/middleware/error-handler.js";
import cors from "cors";
import path from "path";

const app = express();
const port = process.env.PORT || 3777;

// Middleware
app.use(
  cors({
    origin: ["https://forum.selamkebu.com", "http://localhost:5173"],
  }),
);
app.set("json spaces", 2);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

//forbiddes the live server not use cashed data when serving the app
app.set("etag", false);
app.use("/api", (req, res, next) => {
  res.set("Cache-Control", "no-store, private");
  next();
});

// Health check
app.get("/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date() });
});

//main router
app.use("/api", mainRouter);
// Serve the built frontend
const frontendPath = path.resolve(import.meta.dirname, "../frontend/dist");
app.use(express.static(frontendPath));
app.get(/^(?!\/api(\/|$)).*/, (req, res) => {
  res.sendFile(path.join(frontendPath, "index.html"));
});
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    // Test database connection
    const connection = await db.getConnection();

    console.log("Database connection established successfully.");
    connection.release();

    app.listen(port, (err) => {
      if (err) {
        console.error("Failed to start the server:", err.message);
        process.exit(1);
      }
      console.log(`Server running on port http://localhost:${port}`);
    });
  } catch (error) {
    console.error(
      "Failed to connect to the database. Server not started.",
      error.message,
    );
    process.exit(1);
  }
};

startServer();
