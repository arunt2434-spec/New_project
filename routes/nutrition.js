const express = require('express');
const router = express.Router();

// GET /api/nutrition?query=...
router.get('/', async (req, res) => {
    try {
        const query = req.query.query;
        if (!query) {
            return res.status(400).json({ success: false, message: 'Query parameter is required' });
        }

        const apiKey = process.env.NUTRITION_API_KEY;
        if (!apiKey) {
            console.error('NUTRITION_API_KEY is missing in .env');
            return res.status(500).json({ success: false, message: 'API key configuration missing' });
        }

        const url = `https://api.calorieninjas.com/v1/nutrition?query=${encodeURIComponent(query)}`;

        console.log(`Forwarding nutrition request for: ${query}`);
        
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'X-Api-Key': apiKey,
                'Content-Type': 'application/json'
            }
        });

        if (!response.ok) {
            const errorText = await response.text();
            console.error(`API Ninjas error (${response.status}):`, errorText);
            return res.status(response.status).json({ 
                success: false, 
                message: `API Ninjas Error: ${response.status}`,
                details: errorText
            });
        }

        const data = await response.json();
        // Return only the items array as expected by the frontend
        res.json(data);
        
    } catch (error) {
        console.error('Nutrition proxy error:', error.message);
        res.status(500).json({ success: false, message: 'Internal server error processing nutrition request' });
    }
});

module.exports = router;
