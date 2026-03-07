import pkg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pkg;

// Remove channel_binding from URL if present (causes issues with some pg versions)
let connectionString = process.env.DATABASE_URL;
if (connectionString) {
  connectionString = connectionString.replace("&channel_binding=require", "");
}

export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

// Handle pool errors globally
pool.on("error", (err) => {
  console.error("PostgreSQL pool error:", err.message);
});

export const connectPostgres = async () => {
  try {
    const client = await pool.connect();
    console.log("PostgreSQL connected");
   client.release();
  } catch (err) {
    console.error("PostgreSQL connection error:", err.message);
    console.error("Check your DATABASE_URL in .env file");
  }
};
