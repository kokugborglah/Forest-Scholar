
import { GoogleGenAI, Type } from "@google/genai";
import { Mission, Secret, HomeworkAnalysis } from "../types";

// Helper to initialize AI
const getAI = () => {
  const apiKey = process.env.API_KEY;
  if (!apiKey) {
    throw new Error("API Key not found in environment variables");
  }
  return new GoogleGenAI({ apiKey });
};

export const generateMissionsFromSyllabus = async (syllabusInput: string | { inlineData: { data: string, mimeType: string } }): Promise<Mission[]> => {
  const ai = getAI();
  
  const promptText = `
    You are a Game Master for a survival game called "99 Nights". 
    Convert the following study syllabus/text (or attached document) into engaging "Survival Challenges".
    Each challenge is essentially a multiple-choice question based on the text.
    
    The tone should be: "To survive the night, you must solve this..." or "You found a mysterious note..."
    
    Generate at least 5 questions.
  `;

  // Prepare contents based on input type (Text or File)
  const contents = typeof syllabusInput === 'string' 
    ? [promptText, `Syllabus Content:\n${syllabusInput.substring(0, 20000)}`] 
    : [promptText, syllabusInput];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: { 
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswerIndex: { type: Type.INTEGER },
              explanation: { type: Type.STRING },
              difficulty: { type: Type.STRING, enum: ['easy', 'medium', 'hard'] },
              topic: { type: Type.STRING }
            },
            required: ['question', 'options', 'correctAnswerIndex', 'explanation', 'difficulty', 'topic']
          }
        }
      }
    });

    if (response.text) {
      const data = JSON.parse(response.text);
      // Map to internal structure with rewards
      return data.map((item: any, index: number) => ({
        id: `mission-${Date.now()}-${index}`,
        ...item,
        isCompleted: false,
        reward: calculateReward(item.difficulty)
      }));
    }
    return [];
  } catch (error) {
    console.error("Error generating missions:", error);
    throw error;
  }
};

const calculateReward = (difficulty: string) => {
  switch (difficulty) {
    case 'hard': return { wood: 50, food: 30, xp: 100, gold: 50 };
    case 'medium': return { wood: 30, food: 15, xp: 50, gold: 25 };
    default: return { wood: 10, food: 5, xp: 25, gold: 10 };
  }
};

export const generateSecretWithThinking = async (topic: string, currentLevel: number): Promise<Secret> => {
  const ai = getAI();

  const prompt = `
    The player has reached level ${currentLevel} in the forest.
    They are studying: ${topic}.
    
    Create a "Deep Secret" or "Legend of the Forest" that ties a complex concept from the topic into a mysterious riddle or lore entry.
    This requires deep thinking to connect the educational concept with a fantasy survival metaphor.
    
    The output must be a JSON object with title, lore (story), riddle (the question), and solution.
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview", // Using the thinking model
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }, // Max thinking for deep integration
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            lore: { type: Type.STRING },
            riddle: { type: Type.STRING },
            solution: { type: Type.STRING }
          },
          required: ['title', 'lore', 'riddle', 'solution']
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as Secret;
    }
    throw new Error("No text returned from thinking model");
  } catch (error) {
    console.error("Error generating secret:", error);
    throw error;
  }
};

export const analyzeHomework = async (input: string | { inlineData: { data: string, mimeType: string } }): Promise<HomeworkAnalysis> => {
  const ai = getAI();
  
  const prompt = `
    You are a supportive, expert tutor for a Grade 6 student (approx 11 years old).
    Analyze the provided homework assignment (text or image/pdf).
    
    Your goal is to:
    1. Summarize what the homework is about simply (Mission Briefing).
    2. List specific steps/expectations of what the student needs to do to complete it exceptionally (Tactical Objectives).
    3. Explain the core concepts involved in simple terms (Intel/Armory).
    4. Create 3 practice exam questions that would help prepare for a test on this material (Battle Simulation).
  `;

  const contents = typeof input === 'string' 
    ? [prompt, `Homework Content:\n${input}`] 
    : [prompt, input];

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: contents,
      config: {
        thinkingConfig: { thinkingBudget: 2048 }, // Use thinking for better breakdown
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            objectives: { 
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "A list of actionable steps the student must take."
            },
            keyConcepts: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  concept: { type: Type.STRING },
                  explanation: { type: Type.STRING }
                }
              }
            },
            examPrep: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: "3 practice questions for exam prep."
            }
          },
          required: ['summary', 'objectives', 'keyConcepts', 'examPrep']
        }
      }
    });

    if (response.text) {
      return JSON.parse(response.text) as HomeworkAnalysis;
    }
    throw new Error("Failed to analyze homework");
  } catch (error) {
    console.error("Homework analysis error:", error);
    throw error;
  }
};
