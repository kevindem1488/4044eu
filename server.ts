import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs/promises";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;
  const SETTINGS_FILE = path.join(__dirname, "settings.json");

  app.use(express.json());

  // Initialize settings file if it doesn't exist
  try {
    await fs.access(SETTINGS_FILE);
  } catch {
    await fs.writeFile(SETTINGS_FILE, JSON.stringify({
      geminiApiKey: "",
      footballDataApiKey: "",
      theme: "light",
      notificationsEnabled: true,
      customOptions: {}
    }, null, 2));
  }

  // API Routes
  app.get("/api/settings", async (req, res) => {
    try {
      const data = await fs.readFile(SETTINGS_FILE, "utf-8");
      res.json(JSON.parse(data));
    } catch (error) {
      res.status(500).json({ error: "Failed to load settings" });
    }
  });

  app.post("/api/settings", async (req, res) => {
    try {
      const newSettings = req.body;
      await fs.writeFile(SETTINGS_FILE, JSON.stringify(newSettings, null, 2));
      res.json({ message: "Settings saved successfully", settings: newSettings });
    } catch (error) {
      res.status(500).json({ error: "Failed to save settings" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
