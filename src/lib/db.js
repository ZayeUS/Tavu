import { Pool } from '@neondatabase/serverless';

// Initialize the database pool
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

export { pool };

// A simple query function
export async function query(sql, params) {
  const { rows } = await pool.query(sql, params);
  return rows;
}