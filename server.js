import express from "express";
import { createDB } from "./db.js";

const app = express();
const port = 3000;

app.get("/hotels", async (req, res) => {
  const db = await createDB();
  const hotels = await db.all("SELECT * FROM hotels");
  res.json(hotels);
});

app.listen(port, () => {
  console.log(`API berjalan di http://localhost:${port}`);
});
