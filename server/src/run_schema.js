// One-time schema runner — creates all CodingJem tables in Supabase
const { Client } = require('pg');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

// Supabase PostgreSQL direct connection string
// Format: postgresql://postgres.[project-ref]:[password]@aws-0-ap-south-1.pooler.supabase.com:6543/postgres
// Using the connection via SUPABASE_URL: extract project ref and build connection string
const projectRef = process.env.SUPABASE_URL.replace('https://', '').replace('.supabase.co', '');
const connStr = `postgresql://postgres.${projectRef}:${process.env.SUPABASE_DB_PASSWORD}@aws-0-ap-south-1.pooler.supabase.com:6543/postgres`;

const run = async () => {
  const client = new Client({ connectionString: connStr, ssl: { rejectUnauthorized: false } });
  try {
    await client.connect();
    console.log('✅ Connected to Supabase PostgreSQL');
    const sql = fs.readFileSync(path.join(__dirname, '../../supabase_schema.sql'), 'utf8');
    await client.query(sql);
    console.log('✅ Schema created successfully — all 12 tables ready!');
  } catch (err) {
    console.error('❌ Schema error:', err.message);
  } finally {
    await client.end();
  }
};
run();
