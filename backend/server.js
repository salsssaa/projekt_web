const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

const initDB = async () => {
    try {
        const initSQL = fs.readFileSync(path.join(__dirname, 'src/config/init.sql'), 'utf8');
        await pool.query(initSQL);
        console.log('Database initialized successfully');
    } catch (err) {
        console.error('Error initializing database:', err.message);
    }
};

const eventRoutes = require('./src/routes/eventRoutes');
const categoryRoutes = require('./src/routes/categoryRoutes');
const calendarRoutes = require('./src/routes/calendarRoutes');
const statsRoutes = require('./src/routes/statsRoutes');

app.use('/api/events', eventRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/calendars', calendarRoutes);
app.use('/api/stats', statsRoutes);

app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Something went wrong!' });
});

app.listen(PORT, async () => {
    console.log(`Server running on http://localhost:${PORT}`);
    await initDB();
});
