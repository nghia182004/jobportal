import "dotenv/config"
// To run this code you need to install the following dependencies:
// npm install @google/genai mime
// npm install -D @types/node

import {
    GoogleGenAI,
} from '@google/genai';

const safetySettings = [
    {
        category: "HARM_CATEGORY_HARASSMENT",
        threshold: "BLOCK_LOW_AND_ABOVE",
    },
    {
        category: "HARM_CATEGORY_HATE_SPEECH",
        threshold: "BLOCK_LOW_AND_ABOVE",
    },
];

async function listAvailableModels() {
    try {
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const modelList = await genAI.listModels();

        console.log("Available models:");
        modelList.models.forEach(model => {
            console.log(`- ${model.name}`);
            console.log(`  Supported methods: ${model.supportedGenerationMethods.join(', ')}`);
        });
    } catch (error) {
        console.error("Error listing models:", error);
    }
}

listAvailableModels();

async function GetGenerate(prompt, sendChunk) { // Add sendChunk as parameter
    const ai = new GoogleGenAI({
        apiKey: process.env.GEMINI_API_KEY,
    });
    const config = {
        responseMimeType: 'text/plain',
        safetySettings: safetySettings,
    };
    const model = 'gemini-2.5-flash';
    const contents = [
        {
            role: 'user',
            parts: [
                {
                    text: prompt,
                },
            ],
        },
    ];

    try {
        const response = await ai.models.generateContentStream({
            model,
            config,
            contents,
        });

        let fullResponse = '';
        for await (const chunk of response) {
            const chunkText = chunk.text;
            fullResponse += chunkText;

            // Send chunk if callback provided
            if (sendChunk && typeof sendChunk === 'function') {
                sendChunk(chunkText);
            }
        }

        return fullResponse;
    } catch (err) {
        console.error('Generation error:', err);
        throw err;
    }
}

export default GetGenerate