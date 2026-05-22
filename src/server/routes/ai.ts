import express from "express";
import Groq from "groq-sdk";
import { authenticateToken } from "../auth.ts";

const router = express.Router();

const GROQ_API_KEY = process.env.GROQ_API_KEY;
if (!GROQ_API_KEY) {
  console.warn("GROQ_API_KEY is not defined in environment variables. AI features will be disabled.");
}
const groq = GROQ_API_KEY ? new Groq({ apiKey: GROQ_API_KEY }) : null;

router.post("/generate-mcqs", authenticateToken, async (req, res) => {
  const { topic, count = 5 } = req.body;
  if (!groq) return res.status(503).json({ error: "AI service is currently unavailable. Please check server configuration." });
  const model = "llama-3.3-70b-versatile";
  
  const prompt = `Generate ${count} multiple choice questions about "${topic}" suitable for a KG (Kindergarten) / Primary school student. 
  Make the questions interactive and easy to understand.
  
  Return the result strictly as a JSON array of objects with the following schema:
  [
    {
      "question_text": "text of the question",
      "options": ["A", "B", "C", "D"],
      "correct_index": 0,
      "points": 1,
      "explanation": "professional explanation"
    }
  ]`;

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a professional educational content generator. You must output only valid JSON."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: model,
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) return res.status(500).json({ error: "No content received from Groq" });
    
    const parsed = JSON.parse(content);
    const questions = Array.isArray(parsed) ? parsed : (parsed.questions || Object.values(parsed)[0]);
    res.json(questions);
  } catch (error) {
    console.error("Groq AI error:", error);
    res.status(500).json({ error: "Failed to generate questions with Groq AI." });
  }
});

router.post("/generate-explanation", authenticateToken, async (req, res) => {
  const { question, correctAnswer } = req.body;
  if (!groq) return res.status(503).json({ error: "AI service is currently unavailable." });
  const model = "llama-3.3-70b-versatile";
  
  const prompt = `Provide a very short, professional academic explanation (max 2 sentences) for why the following answer is correct for the given question.
  Question: "${question}"
  Correct Answer: "${correctAnswer}"`;

  try {
    const completion = await groq.chat.completions.create({
      messages: [
        {
          role: "system",
          content: "You are a professional academic tutor."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      model: model,
      temperature: 0.5,
    });

    const explanation = completion.choices[0]?.message?.content?.trim() || "No explanation generated.";
    res.json({ explanation });
  } catch (error) {
    console.error("Groq AI explanation error:", error);
    res.status(500).json({ error: "Failed to generate explanation." });
  }
});

export default router;
