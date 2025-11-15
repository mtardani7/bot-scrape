import sqlite3 from "sqlite3";
import { open } from "sqlite";

export async function createDB() {
  return open({
    filename: "./hotels.db",
    driver: sqlite3.Database,
  });
}

export async function initHotelTable() {
  const db = await createDB();

  await db.exec(`
    CREATE TABLE IF NOT EXISTS hotels (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      rating TEXT,
      price TEXT
    )
  `);

  return db;
}

export async function insertHotel(db, hotel) {
  await db.run(
    `INSERT INTO hotels (name, rating, price) VALUES (?, ?, ?)`,
    [hotel.name, hotel.rating, hotel.price]
  );
}
