import express from "express";
import { api } from "./routes/api.js";

const app = express();

app.use(express.json());
app.use("/api", api);

// Penanganan error umum, supaya client selalu dapat JSON
app.use((err: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error(err);
  res.status(500).json({ error: "Terjadi kesalahan di server" });
});

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});
