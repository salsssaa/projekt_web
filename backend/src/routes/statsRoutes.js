const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const totalResult = await pool.query('SELECT COUNT(*) as total FROM events');
        const currentMonthResult = await pool.query(`
            SELECT COUNT(*) as count FROM events 
            WHERE EXTRACT(MONTH FROM "start") = EXTRACT(MONTH FROM CURRENT_DATE)
            AND EXTRACT(YEAR FROM "start") = EXTRACT(YEAR FROM CURRENT_DATE)
        `);
        const categoriesResult = await pool.query('SELECT COUNT(*) as count FROM categories');
        const calendarsResult = await pool.query('SELECT COUNT(*) as count FROM calendars');
        const upcomingResult = await pool.query(`
            SELECT COUNT(*) as count FROM events 
            WHERE "start" >= CURRENT_TIMESTAMP 
            AND "start" <= CURRENT_TIMESTAMP + INTERVAL '7 days'
        `);

        res.json({
            total: parseInt(totalResult.rows[0].total),
            currentMonth: parseInt(currentMonthResult.rows[0].count),
            categories: parseInt(categoriesResult.rows[0].count),
            calendars: parseInt(calendarsResult.rows[0].count),
            upcoming: parseInt(upcomingResult.rows[0].count)
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch stats' });
    }
});

module.exports = router;
