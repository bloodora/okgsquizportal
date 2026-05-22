import axios from "axios";
import { useAuthStore } from "./store";

export async function generateMCQs(topic: string, count: number = 5) {
  try {
    const { token } = useAuthStore.getState();
    const { data } = await axios.post("/api/ai/generate-mcqs", { topic, count }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return data;
  } catch (error) {
    console.error("AI generation failed:", error);
    throw new Error("Failed to generate questions. Verify AI configuration.");
  }
}

export async function generateExplanation(question: string, correctAnswer: string) {
  try {
    const { token } = useAuthStore.getState();
    const { data } = await axios.post("/api/ai/generate-explanation", { question, correctAnswer }, {
      headers: { Authorization: `Bearer ${token}` }
    });
    return data.explanation;
  } catch (error) {
    console.error("AI explanation failed:", error);
    return "Failed to generate AI rationale.";
  }
}
