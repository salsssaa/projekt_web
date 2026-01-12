const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const { start, end } = req.query;
        let query = 'SELECT * FROM events';
        let params = [];

        if (start && end) {
            query += ' WHERE "start" >= $1 AND "end" <= $2';
            params = [start, end];
        } else if (start) {
            query += ' WHERE "start" >= $1';
            params = [start];
        } else if (end) {
            query += ' WHERE "end" <= $1';
            params = [end];
        }

        query += ' ORDER BY "start" ASC';
        const result = await pool.query(query, params);
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch events' });
    }
});

router.get('/search', async (req, res) => {
    try {
        const { q } = req.query;
        if (!q) {
            return res.status(400).json({ error: 'Search query is required' });
        }
        const result = await pool.query(
            'SELECT * FROM events WHERE LOWER(title) LIKE LOWER($1) ORDER BY "start" ASC',
            [`%${q}%`]
        );
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to search events' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch event' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { title, description, start, end, all_day, category_id, calendar_id } = req.body;
        if (!title || !start || !end) {
            return res.status(400).json({ error: 'Title, start and end are required' });
        }
        if (new Date(end) <= new Date(start)) {
            return res.status(400).json({ error: 'End time must be after start time' });
        }
        const result = await pool.query(
            `INSERT INTO events (title, description, "start", "end", all_day, category_id, calendar_id)
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [title, description || null, start, end, all_day || false, category_id || null, calendar_id || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create event' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, start, end, all_day, category_id, calendar_id } = req.body;
        const existing = await pool.query('SELECT * FROM events WHERE id = $1', [id]);
        if (existing.rows.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        if (start && end && new Date(end) <= new Date(start)) {
            return res.status(400).json({ error: 'End time must be after start time' });
        }
        const result = await pool.query(
            `UPDATE events SET title = COALESCE($1, title), description = COALESCE($2, description),
             "start" = COALESCE($3, "start"), "end" = COALESCE($4, "end"), all_day = COALESCE($5, all_day),
             category_id = COALESCE($6, category_id), calendar_id = COALESCE($7, calendar_id),
             updated_at = CURRENT_TIMESTAMP WHERE id = $8 RETURNING *`,
            [title, description, start, end, all_day, category_id, calendar_id, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update event' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM events WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Event not found' });
        }
        res.json({ message: 'Event deleted successfully', event: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete event' });
    }
});

module.exports = router;
