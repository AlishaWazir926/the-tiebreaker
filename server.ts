import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Lazy-loaded Gemini Client
let aiInstance: GoogleGenAI | null = null;

function getGeminiClient(): GoogleGenAI {
  if (!aiInstance) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not defined in the environment variables. Please add it via Settings > Secrets.");
    }
    aiInstance = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
  }
  return aiInstance;
}

// Schemas for the three analysis modes
const prosConsSchema = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      description: "List of options being compared with their respective pros and cons.",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "Name of the option" },
          score: { type: Type.INTEGER, description: "Overall score out of 100 for this option" },
          pros: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                factor: { type: Type.STRING, description: "A pro benefit point" },
                description: { type: Type.STRING, description: "Why this is a pro factor" },
                impact: { type: Type.INTEGER, description: "Impact score from 1 (minor) to 5 (critical benefit)" }
              },
              required: ["factor", "description", "impact"]
            }
          },
          cons: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                factor: { type: Type.STRING, description: "A con drawback point" },
                description: { type: Type.STRING, description: "Why this is a con factor" },
                impact: { type: Type.INTEGER, description: "Negative impact score from 1 (minor) to 5 (critical risk)" }
              },
              required: ["factor", "description", "impact"]
            }
          },
          summary: { type: Type.STRING, description: "Brief summary of this option" }
        },
        required: ["name", "score", "pros", "cons", "summary"]
      }
    },
    verdict: { type: Type.STRING, description: "The definitive recommended choice/decision" },
    recommendation: { type: Type.STRING, description: "A detailed and balanced synthesis explaining the recommendation" },
    actionPlan: {
      type: Type.ARRAY,
      description: "Immediate actionable next steps to implement the decision",
      items: { type: Type.STRING }
    }
  },
  required: ["options", "verdict", "recommendation", "actionPlan"]
};

const comparisonSchema = {
  type: Type.OBJECT,
  properties: {
    options: {
      type: Type.ARRAY,
      description: "List of option names",
      items: { type: Type.STRING }
    },
    criteria: {
      type: Type.ARRAY,
      description: "Criteria used for evaluating and comparing options",
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: "The evaluation criterion (e.g. Cost, Ease of Use, Reliability)" },
          description: { type: Type.STRING, description: "What this criterion means in this context" },
          ratings: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                option: { type: Type.STRING, description: "The option name being rated" },
                score: { type: Type.INTEGER, description: "Score from 1 to 10" },
                comment: { type: Type.STRING, description: "Brief explanation of the score" }
              },
              required: ["option", "score", "comment"]
            }
          }
        },
        required: ["name", "description", "ratings"]
      }
    },
    optionSummaries: {
      type: Type.ARRAY,
      description: "Overall suitability summaries for each option",
      items: {
        type: Type.OBJECT,
        properties: {
          option: { type: Type.STRING, description: "The name of the option" },
          overallScore: { type: Type.INTEGER, description: "Overall score out of 100" },
          highlight: { type: Type.STRING, description: "The biggest strength or highlight of this option" },
          warning: { type: Type.STRING, description: "The biggest risk or drawback of this option" }
        },
        required: ["option", "overallScore", "highlight", "warning"]
      }
    },
    verdict: { type: Type.STRING, description: "The definitive winner/recommendation" },
    verdictReason: { type: Type.STRING, description: "Detailed, insightful explanation of why this option breaks the tie" },
    actionPlan: {
      type: Type.ARRAY,
      description: "Immediate actionable list of next steps",
      items: { type: Type.STRING }
    }
  },
  required: ["options", "criteria", "optionSummaries", "verdict", "verdictReason", "actionPlan"]
};

const swotSchema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "The title of the decision or strategy being evaluated" },
    strengths: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          point: { type: Type.STRING, description: "Internal strength factor" },
          description: { type: Type.STRING, description: "Explanation of this strength" },
          priority: { type: Type.STRING, description: "Significance: High, Medium, or Low" }
        },
        required: ["point", "description", "priority"]
      }
    },
    weaknesses: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          point: { type: Type.STRING, description: "Internal weakness factor" },
          description: { type: Type.STRING, description: "Explanation of this weakness" },
          priority: { type: Type.STRING, description: "Significance: High, Medium, or Low" }
        },
        required: ["point", "description", "priority"]
      }
    },
    opportunities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          point: { type: Type.STRING, description: "External opportunity factor" },
          description: { type: Type.STRING, description: "Explanation of this opportunity" },
          priority: { type: Type.STRING, description: "Significance: High, Medium, or Low" }
        },
        required: ["point", "description", "priority"]
      }
    },
    threats: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          point: { type: Type.STRING, description: "External threat factor" },
          description: { type: Type.STRING, description: "Explanation of this threat/risk" },
          priority: { type: Type.STRING, description: "Significance: High, Medium, or Low" }
        },
        required: ["point", "description", "priority"]
      }
    },
    strategicTakeaway: { type: Type.STRING, description: "Synthesized takeaway linking SWOT elements" },
    verdict: { type: Type.STRING, description: "The tiebreaker verdict/recommendation on how to proceed" },
    actionPlan: {
      type: Type.ARRAY,
      description: "List of next steps to leverage strengths/opportunities and mitigate weaknesses/threats",
      items: { type: Type.STRING }
    }
  },
  required: ["title", "strengths", "weaknesses", "opportunities", "threats", "strategicTakeaway", "verdict", "actionPlan"]
};

// API Endpoint to Analyze Decisions
app.post("/api/analyze-decision", async (req, res) => {
  try {
    const { title, analysisType, context, options } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ error: "Decision title is required." });
    }

    const ai = getGeminiClient();

    let systemInstruction = "You are 'The Tiebreaker', a world-class strategic consultant and decision-making advisor. " +
      "Your goal is to cut through analysis paralysis, offer highly objective, sharp, and deeply analytical feedback, " +
      "and provide a clear, confident, definitive recommendation (verdict) to resolve the user's dilemma. " +
      "Avoid fence-sitting, always provide a clear winner or definitive path forward. Be pragmatic, realistic, and highly helpful.";

    let prompt = `I need help making this decision: "${title}"\n`;

    if (context && context.trim()) {
      prompt += `Additional Context & Key Goals: ${context}\n`;
    }

    if (options && Array.isArray(options) && options.length > 0) {
      prompt += `Options to consider: ${options.map(opt => `"${opt}"`).join(", ")}\n`;
    }

    let selectedSchema;
    if (analysisType === "pros_cons") {
      selectedSchema = prosConsSchema;
      prompt += `\nConduct a rigorous Pros and Cons Analysis. Give each option an overall suitability score (0-100), itemize 3-5 distinct Pros and Cons for each option, assign weighted impact/significance levels (1-5) to each factor, write a brief option summary, and deliver a definitive Tiebreaker verdict with an actionable next-steps plan.`;
    } else if (analysisType === "comparison") {
      selectedSchema = comparisonSchema;
      prompt += `\nConduct a Comparison Table Matrix. Compare the options across 4-6 highly relevant evaluation criteria. For each criterion, rate each option from 1 to 10 with a brief comment explaining the score. Provide overall summaries for each option, highlight unique benefits and critical risks, and state a definitive verdict and actionable implementation plan.`;
    } else if (analysisType === "swot") {
      selectedSchema = swotSchema;
      prompt += `\nConduct a strategic SWOT Analysis for this decision/option. Identify 4-5 items per category: Strengths (internal benefits), Weaknesses (internal limits), Opportunities (external upsides/potentials), and Threats (external risks/hurdles). Assign priorities (High, Medium, Low) to each item. Provide a deep strategic synthesis, a definitive verdict on whether and how to proceed, and a concrete action plan.`;
    } else {
      return res.status(400).json({ error: `Invalid analysisType: ${analysisType}. Must be "pros_cons", "comparison", or "swot".` });
    }

    console.log(`Analyzing decision "${title}" with type "${analysisType}"...`);

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.3, // keeps it objective and focused
        responseMimeType: "application/json",
        responseSchema: selectedSchema,
      }
    });

    const text = response.text;
    if (!text) {
      throw new Error("No response text received from the Gemini model.");
    }

    const result = JSON.parse(text.trim());
    res.json({ result });
  } catch (error: any) {
    console.error("Error analyzing decision:", error);
    res.status(500).json({
      error: error.message || "An internal error occurred during analysis.",
      isApiKeyMissing: error.message?.includes("GEMINI_API_KEY")
    });
  }
});

// Start function handling dev/production mode
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT} in ${process.env.NODE_ENV || "development"} mode.`);
  });
}

start();
