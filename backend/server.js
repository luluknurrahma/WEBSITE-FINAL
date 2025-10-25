import express from "express";
import pkg from "pg";
import cors from "cors";
import { lokasiQuery, buildObservasiQuery, buildPrediksiQuery } from "./db/queries.js";

const { Pool } = pkg;
const app = express();
app.use(cors());

// === KONEKSI DATABASE ===
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "latsar",
  password: "123456",
  port: 5432,
});

// === 1️⃣ Ambil daftar lokasi unik ===
app.get("/api/lokasi", async (req, res) => {
  try {
    const q = lokasiQuery();
    const result = await pool.query(q.text, q.values);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error lokasi:", err);
    res.status(500).send("Database error (lokasi)");
  }
});

// === 2️⃣ Ambil data observasi ===
app.get("/api/observasi", async (req, res) => {
  try {
    const { lokasi, start, end } = req.query;

    const q = buildObservasiQuery({ lokasi, start, end, limit: 200 });
    const result = await pool.query(q.text, q.values);
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error observasi:", err);
    res.status(500).send("Database error (observasi)");
  }
});

// === 3️⃣ Ambil data prediksi ===
// app.get("/api/prediksi", async (req, res) => {
//   try {
//     const { lokasi, start, end } = req.query;
//     console.log('Debug - Prediksi request:', { lokasi, start, end });
    
//     const q = buildPrediksiQuery({ lokasi, start, end, limit: 200 });
//     console.log('Debug - Running query:', q);
    
//     const result = await pool.query(q.text, q.values);
//     console.log('Debug - Got rows:', result.rows.length);
    
//     // Log a sample row to verify column names
//     if (result.rows.length > 0) {
//       console.log('Debug - Sample row:', result.rows[0]);
//     }
    
//     res.json(result.rows.map(row => ({
//       station_name: row.source_file,
//       MESSAGEDATE: row.pred_time,
//       water_sea_level: row.Estimated
//     })));
//   } catch (err) {
//     console.error("❌ Error prediksi detail:", {
//       message: err.message,
//       code: err.code,
//       detail: err.detail,
//       table: err.table
//     });
//     res.status(500).send("Database error (prediksi)");
//   }
// });
// === 3️⃣ Ambil data prediksi ===


// app.get("/api/prediksi", async (req, res) => {
//   try {
//     const { lokasi, start, end } = req.query;

//     const q = buildPrediksiQuery({ lokasi, start, end, limit: 100 });
//     const result = await pool.query(q.text, q.values);

//     res.json(result.rows);
//   } catch (err) {
//     console.error("❌ Error prediksi detail:", err.message);
//     res.status(500).json({ error: "Database error (prediksi)", detail: err.message });
//   }
// });


app.get("/api/prediksi", async (req, res) => {
  try {
    const { lokasi, start, end } = req.query;

    // Build query with optional filters
    const q = buildPrediksiQuery({ lokasi, start, end, limit: 200 });

    const result = await pool.query(q.text, q.values);

    // Return rows directly in desired format
    res.json(result.rows);
  } catch (err) {
    console.error("❌ Error prediksi detail:", err);
    res.status(500).json({
      error: "Database error (prediksi)",
      detail: err.message,
    });
  }
});



// === Jalankan server ===
app.listen(5000, () => {
  console.log("✅ Backend jalan di http://localhost:5000");
});
