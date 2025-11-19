import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { CombatResult, Stats } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// --- Models ---
// Fast responses for flavor text
const MODEL_FAST = 'gemini-2.5-flash-lite'; 
// Standard intelligence for general chat
const MODEL_STD = 'gemini-2.5-flash';
// High intelligence for complex analysis/thinking
const MODEL_SMART = 'gemini-3-pro-preview';

/**
 * Generate flavor text for an expedition location.
 */
export const getLocationFlavorText = async (locationName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: `Write a single, atmospheric sentence describing the ${locationName} in an ancient Roman fantasy setting. Keep it under 20 words.`,
    });
    return response.text || "The air is still, waiting for blood.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "You enter the dangerous grounds.";
  }
};

/**
 * Generate a taunt from an arena opponent.
 */
export const getGladiatorTaunt = async (enemyName: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_FAST,
      contents: `Write a short, aggressive taunt (max 10 words) from a gladiator named ${enemyName}.`,
    });
    return response.text || "Prepare to die!";
  } catch (error) {
    return "I will crush you!";
  }
};

/**
 * Analyze a combat result and provide strategic advice using Thinking Mode.
 */
export const analyzeCombatLoss = async (combatResult: CombatResult, playerStats: Stats): Promise<string> => {
  try {
    const prompt = `
      I am playing a gladiator RPG. I just lost a fight against ${combatResult.enemyName}.
      My Stats: ${JSON.stringify(playerStats)}.
      Combat Log Summary (last 3 lines): ${combatResult.log.slice(-3).map(l => l.message).join('. ')}.
      
      Analyze why I might have lost and suggest which stat (Strength, Dexterity, Agility, Constitution, Intelligence, Charisma) I should train next.
      Be concise but tactical.
    `;

    const response = await ai.models.generateContent({
      model: MODEL_SMART,
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 } // Max thinking for detailed analysis
      }
    });
    return response.text || "Train harder, gladiator.";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The gods were not with you this day. Train your constitution.";
  }
};

/**
 * Chat with the "Oracle" - the in-game helper bot.
 */
export const chatWithOracle = async (message: string, history: {role: string, parts: [{text: string}]}[]): Promise<string> => {
  try {
    const chat = ai.chats.create({
      model: MODEL_SMART,
      config: {
        systemInstruction: "You are the Oracle of the Arena, a mystical ancient Roman guide. You speak in riddles but give helpful advice about the game (Gladiator RPG). Keep answers relatively short (max 3 sentences) unless asked for a story.",
      },
      history: history as any
    });

    const result = await chat.sendMessage({ message });
    return result.text || "The mists obscure my vision...";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "The spirits are silent.";
  }
};

/**
 * Narrate a battle dramatically.
 */
export const narrateBattle = async (log: string[], winner: string, loser: string): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: MODEL_STD,
            contents: `Summarize this RPG battle log into a dramatic 2-sentence paragraph suitable for a gladiator's diary. Winner: ${winner}, Loser: ${loser}. Log: ${log.join(', ')}`
        });
        return response.text || `${winner} emerged victorious over ${loser} after a fierce battle.`;
    } catch (e) {
        return "The battle was long and bloody, but victory was seized.";
    }
}