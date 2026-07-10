import pkg from "pg";

const { Pool } = pkg;

console.log("DATABASE_URL =", process.env.DATABASE_URL);

const db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false,
    },
});

// Test the connection
db.query("SELECT NOW()")
    .then(() => console.log("✅ Connected to PostgreSQL"))
    .catch(err => console.error("❌ PostgreSQL Error:", err));

export default db;