import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { db } from "../config/dbConn.js"


const router3 = express.Router();



router3.get('/dbcheck', async (req, res) => {
    try {
        // Run a simple raw query; "SELECT 1" works on most databases including SQL Server
        await db.$queryRaw`SELECT 1`;

        res.status(200).json({ message: 'Database connection successful!' });
    } catch (err) {
        console.error('Database connection failed:', err.message);
        res.status(500).json({ message: 'Database connection failed.', error: err.message });
    }
});


export default router3;