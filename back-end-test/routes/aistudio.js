import express from 'express';
import GetGenerate from '../scripts/aistudio.js';



const AiRouter = express.Router();

AiRouter.post('/ai', async (req, res) => {
    try {
        const { prompt } = req.body;

        if (!prompt) {
            return res.status(400).json({ error: 'Prompt is required' });
        }

        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');

        // Define the chunk sender
        const sendChunk = (text) => {
            res.write(`data: ${JSON.stringify({ text })}\n\n`);
        };

        await GetGenerate(prompt, sendChunk); // Pass sendChunk as argument

        res.end();
    } catch (err) {
        console.error('Generation error:', err);
        res.status(500).json({ error: 'AI generation failed' });
    }
});

export default AiRouter;