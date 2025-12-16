const express = require('express');
const cors = require('cors');
const Groq = require('groq-sdk');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static(__dirname));

// Initialize Groq with your key
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

app.post('/analyze-trade', async (req, res) => {
    const { sideA, sideB } = req.body;

    console.log(`Analyzing: ${sideA} vs ${sideB}`);

    const prompt = `
    You are an expert fantasy football trade analyst.
    
    Trade Details:
    Side A gets: ${sideA}
    Side B gets: ${sideB}
    
    Task:
    Analyze player value, potential upside, and injury risk. Determine if the trade is fair or if one side wins significantly (a "fleece").
    
    Output Requirement:
    Return ONLY a JSON object. Do not include markdown formatting (like \`\`\`json). 
    The JSON must follow this schema:
    {
        "verdict": "Fair Trade", "Side A Fleeced", or "Side B Fleeced",
        "score": (integer 0-100, where 50 is perfectly fair),
        "analysis": "A concise, 3-sentence explanation of the verdict."
    }
    `;

    try {
        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile", // Fast, smart, and reliable
            temperature: 0.1, // Low temperature for consistent results
            response_format: { type: "json_object" } // Forces strict JSON
        });

        // Parse the response
        const result = JSON.parse(chatCompletion.choices[0].message.content);
        res.json(result);

    } catch (error) {
        console.error("Groq API Error:", error);
        res.status(500).json({ 
            verdict: "Error", 
            score: 0, 
            analysis: "The referee couldn't review the play. Please try again." 
        });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`4th&Fleece Server running on http://localhost:${PORT}`));