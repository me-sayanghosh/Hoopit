import { GoogleGenerativeAI } from '@google/generative-ai';
import { AppError, asyncHandler } from '../utils/httpError.js';
import { isValidHttpUrl } from '../utils/helper.js';

const FIELD_PROMPTS = {
    alias: 'Generate a short, catchy, and URL-friendly slug/alias (max 15 characters, lowercase, no spaces, only hyphens if needed). Respond ONLY with the alias text, nothing else.',
    tags: 'Generate 2 to 3 relevant tags/categories separated by commas (e.g. tech, tool, ai). Respond ONLY with the comma-separated text, nothing else.',
    comments: 'Generate a short, helpful internal comment explaining what this link might be used for (max 1 sentence). Respond ONLY with the comment text, nothing else.',
    title: 'Generate a concise, engaging meta title for this link (max 50 characters). Respond ONLY with the title text, nothing else.',
    description: 'Generate a short, descriptive meta summary for this link (1 sentence). Respond ONLY with the description text, nothing else.',
};

let cachedClient = null;
let cachedApiKey = null;

const getGeminiModel = () => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
        throw new AppError('AI services are not configured on the server.', 503);
    }

    if (!cachedClient || cachedApiKey !== apiKey) {
        cachedClient = new GoogleGenerativeAI(apiKey);
        cachedApiKey = apiKey;
    }

    return cachedClient.getGenerativeModel({ model: 'gemini-2.5-flash-lite' });
};

export const generateSuggestion = asyncHandler(async (req, res) => {
    const { url, field } = req.body || {};

    if (!isValidHttpUrl(url)) {
        throw new AppError('A valid http:// or https:// destination URL is required.', 400);
    }

    const fieldInstruction = FIELD_PROMPTS[field];
    if (!fieldInstruction) {
        throw new AppError('Invalid field for generation.', 400);
    }

    const sanitizedUrl = new URL(url.trim()).href;
    const model = getGeminiModel();
    const prompt = `Analyze this URL and the resource it represents: ${sanitizedUrl}\n\n${fieldInstruction}`;

    try {
        const result = await model.generateContent(prompt);
        const text = result.response.text().trim().replace(/^["']|["']$/g, '');
        res.status(200).json({ suggestion: text });
    } catch (error) {
        const status = error?.status || error?.statusCode;
        if (status === 429 || /\b429\b/.test(error?.message || '')) {
            throw new AppError('AI rate limit exceeded. Please wait a few seconds and try again.', 429);
        }
        throw new AppError('Failed to generate AI suggestion.', 502);
    }
});
