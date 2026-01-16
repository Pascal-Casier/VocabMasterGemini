
import { GoogleGenAI, Type } from "@google/genai";

export const aiHelper = {
  generateDefinition: async (word: string) => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Donne une définition courte et claire en français pour le mot suivant : "${word}". Réponds uniquement avec la définition.`,
      });
      return response.text?.trim() || "Définition non trouvée.";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "Erreur lors de la génération de la définition.";
    }
  },

  generateTranslation: async (word: string, targetLang: string = "anglais") => {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Traduis le mot français "${word}" en ${targetLang}. Donne uniquement le mot traduit sans ponctuation.`,
      });
      return response.text?.trim() || "";
    } catch (error) {
      console.error("Gemini Error:", error);
      return "";
    }
  }
};
