import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const ANALYSIS_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    loanDetails: {
      type: Type.OBJECT,
      properties: {
        lenderName: { type: Type.STRING },
        apr: { type: Type.NUMBER, description: "Annual Percentage Rate as a percentage (e.g. 12.5)" },
        termMonths: { type: Type.NUMBER },
        monthlyPayment: { type: Type.NUMBER },
        totalAmountFinanced: { type: Type.NUMBER },
        totalInterest: { type: Type.NUMBER, description: "Estimated total interest over the life of the loan" },
      },
      required: ["lenderName", "apr", "termMonths", "monthlyPayment", "totalAmountFinanced"],
    },
    fees: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          amount: { type: Type.NUMBER },
          description: { type: Type.STRING },
          category: { 
            type: Type.STRING, 
            enum: ["Green", "Yellow", "Red"],
            description: "Green: Mandatory/Govt fees. Yellow: Dealer fees (negotiable but standard). Red: Junk/Add-ons (Always remove)." 
          },
        },
        required: ["name", "amount", "description", "category"],
      },
    },
    marketComparison: {
      type: Type.OBJECT,
      properties: {
        fairApr: { type: Type.NUMBER, description: "Fair market APR for a prime borrower (approx 6-7%)" },
        potentialMonthlySavings: { type: Type.NUMBER },
        potentialTotalSavings: { type: Type.NUMBER },
        rating: { type: Type.STRING, enum: ["Bad", "Fair", "Good", "Great"] },
      },
      required: ["fairApr", "potentialMonthlySavings", "potentialTotalSavings", "rating"],
    },
    negotiationScript: {
      type: Type.STRING,
      description: "A firm, polite 2-sentence script to remove Red fees and lower APR.",
    },
    summary: {
      type: Type.STRING,
      description: "A short, punchy summary of the findings.",
    },
    confidenceScore: {
      type: Type.STRING,
      enum: ["Low", "Medium", "High"],
      description: "Confidence in the OCR and extraction accuracy."
    }
  },
  required: ["loanDetails", "fees", "marketComparison", "negotiationScript", "summary", "confidenceScore"],
};

export interface FileInput {
  base64: string;
  mimeType: string;
}

export const analyzeContract = async (files: FileInput[]): Promise<AnalysisResult> => {
  try {
    const model = "gemini-2.5-flash";
    
    const prompt = `
      You are APRicut, an expert financial auditor.
      Analyze the provided auto loan contract images.
      
      Goal: Find hidden costs, "junk fees", and APR markups.
      
      1. Extract loan details (APR, Term, Monthly Payment, Total Financed). If blurry, estimate.
      2. Identify ALL fees. Classify them:
         - RED: Junk fees (VIN Etch, Nitrogen, GAP markup, excessive Doc fees).
         - YELLOW: Dealer fees (Doc fee under cap, strange admin fees).
         - GREEN: Government fees (Tax, Title, License).
      3. Compare APR to prime market rate (approx 6.5%).
      4. Generate a concise negotiation script.
    `;

    const parts = files.map(f => ({
      inlineData: {
        mimeType: f.mimeType,
        data: f.base64,
      },
    }));

    parts.push({ text: prompt } as any);

    const response = await ai.models.generateContent({
      model: model,
      contents: {
        parts: parts,
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: ANALYSIS_SCHEMA,
        temperature: 0.1,
      },
    });

    const textResponse = response.text;
    if (!textResponse) {
      throw new Error("No response from Gemini");
    }

    const data = JSON.parse(textResponse) as AnalysisResult;
    return data;

  } catch (error) {
    console.error("Error analyzing contract:", error);
    throw error;
  }
};

export const mockAnalysis = (): AnalysisResult => {
  return {
    loanDetails: {
      lenderName: "Big Auto Finance Corp",
      apr: 14.5,
      termMonths: 72,
      monthlyPayment: 685,
      totalAmountFinanced: 35000,
      totalInterest: 14320
    },
    fees: [
      { name: "Tax, Title, License", amount: 2100, description: "Mandatory state fees.", category: "Green" },
      { name: "Doc Fee", amount: 899, description: "Processing fee, typically capped at $85-150 in regulated states.", category: "Red" },
      { name: "Nitrogen Tire Fill", amount: 299, description: "Air is already 78% nitrogen. Pure profit.", category: "Red" },
      { name: "VIN Etching", amount: 399, description: "Security add-on that costs dealer $20.", category: "Red" },
      { name: "GAP Insurance", amount: 1200, description: "Significantly marked up.", category: "Yellow" }
    ],
    marketComparison: {
      fairApr: 6.9,
      potentialMonthlySavings: 153,
      potentialTotalSavings: 11000,
      rating: "Bad"
    },
    negotiationScript: "I've reviewed the contract. The 14.5% APR is well above market. I need the Nitrogen ($299), VIN Etch ($399), and the excessive Doc Fee removed immediately to proceed.",
    summary: "Ouch! This loan is heavy on fat. We found $2,800 in avoidable fees and an APR that costs you $11k extra over 6 years.",
    confidenceScore: "High"
  };
};
