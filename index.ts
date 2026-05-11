import { withMastra } from "@mastra/ai-sdk";
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, ModelMessage } from 'ai'
import { readFileSync } from 'fs';

const google = createGoogleGenerativeAI({
    apiKey: process.env.GEMINI_API_KEY,
    baseURL: process.env.GEMINI_API_ENDPOINT,
})

const model = google('gemini-2.5-flash');

const mastra = withMastra(model);

const file = readFileSync('image.png', { encoding: 'base64' });

const prompt: ModelMessage[] = [
    {
        role: 'user',
        content: [
            {
                type: 'image',
                image: file,
            }
        ],
    }
]

// success
const { text: textWithDirectProider } = await generateText({
    model,
    prompt,
})

console.log("Result from direct google provider: ", textWithDirectProider);

// error
const { text: textWithMastra } = await generateText({
    model: mastra,
    prompt,
})

console.log("Result from mastra: ", textWithMastra);