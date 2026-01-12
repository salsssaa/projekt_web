const express = require('express');
const router = express.Router();
const pool = require('../config/db');

router.get('/', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM calendars ORDER BY name ASC');
        res.json(result.rows);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch calendars' });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('SELECT * FROM calendars WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Calendar not found' });
        }
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to fetch calendar' });
    }
});

router.post('/', async (req, res) => {
    try {
        const { name, description, color, user_id } = req.body;
        if (!name) {
            return res.status(400).json({ error: 'Name is required' });
        }
        const result = await pool.query(
            'INSERT INTO calendars (name, description, color, user_id) VALUES ($1, $2, $3, $4) RETURNING *',
            [name, description || null, color || '#3788d8', user_id || null]
        );
        res.status(201).json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to create calendar' });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { name, description, color } = req.body;
        const existing = await pool.query('SELECT * FROM calendars WHERE id = $1', [id]);
        if (existing.rows.length === 0) {
            return res.status(404).json({ error: 'Calendar not found' });
        }
        const result = await pool.query(
            `UPDATE calendars SET name = COALESCE($1, name), description = COALESCE($2, description),
             color = COALESCE($3, color) WHERE id = $4 RETURNING *`,
            [name, description, color, id]
        );
        res.json(result.rows[0]);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to update calendar' });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const result = await pool.query('DELETE FROM calendars WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Calendar not found' });
        }
        res.json({ message: 'Calendar deleted successfully', calendar: result.rows[0] });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to delete calendar' });
    }
});

module.exports = router;
