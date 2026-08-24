// CodingJem — Express App Entry Point (PERN Stack)
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const errorHandler = require('./middleware/errorHandler');

const app = express();
app.use(cors());
app.use(express.json());

// ── Routes ────────────────────────────────────────────────────────────────────
app.use('/api/auth',         require('./routes/auth'));
app.use('/api/users',        require('./routes/users'));
app.use('/api/lots',         require('./routes/lots'));
app.use('/api/offers',       require('./routes/offers'));
app.use('/api/transactions', require('./routes/transactions'));
app.use('/api/disputes',     require('./routes/disputes'));
app.use('/api/demands',      require('./routes/demands'));
app.use('/api/market',       require('./routes/market'));
app.use('/api/warehouses',   require('./routes/warehouses'));
app.use('/api/shipments',    require('./routes/shipments'));
app.use('/api/admin',        require('./routes/admin'));

app.get('/api/health', (req, res) =>
  res.json({ status: 'ok', platform: 'CodingJem', db: 'Supabase PostgreSQL', version: '2.0.0' })
);

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`\n🌾 CodingJem PERN Server running on port ${PORT}\n📦 Database: Supabase PostgreSQL\n`));

module.exports = app;
