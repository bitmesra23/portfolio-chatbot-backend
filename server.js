// server.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();
const OpenAI = require('openai');

const app = express();

// Use CORS - allow only your frontend domain in production
const FRONTEND_URL = process.env.FRONTEND_URL || '*';
app.use(cors({ origin: FRONTEND_URL }));

app.use(express.json());

// OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

// System prompt for chatbot
const SYSTEM_PROMPT = `
You are an AI portfolio assistant for Ashish Anand, a Fresher Software Engineer.
Only answer questions related to Ashish, his skills, projects, education, and career.
If asked something unrelated, politely redirect.
`;

// Chat endpoint
app.post('/chat', async (req, res) => {
  const { message, history } = req.body;

  if (!message) {
    return res.status(400).json({ reply: 'Message is required.' });
  }

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT },
        ...(history || []),
        { role: 'user', content: message }
      ]
    });

    res.json({
      reply: completion.choices[0].message.content
    });
  } catch (error) {
    console.error('OpenAI error:', error);
    res.status(500).json({ reply: 'AI service error. Please try again later.' });
  }
});

// Dynamic port for deployment
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`✅ Chatbot server running on port ${PORT}`);
});
