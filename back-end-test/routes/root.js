import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';



const router2 = express.Router();

// Fixed route patterns
router2.get("/", (req, res) => {
    res.send("hello world")
});





export default router2;