import express, { Request, Response } from 'express';
import path from 'path';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// API endpoint for AI Strategic Analysis
app.post('/api/analyze-project', async (req: Request, res: Response) => {
  try {
    const { project, milestones, tasks, budget, risks } = req.body;

    const analysisPrompt = `
      Please perform an executive-level status assessment and risk analysis for the following project portfolio details:

      PROJECT INFORMATION:
      ${JSON.stringify(project || {}, null, 2)}

      MILESTONES SUMMARY:
      ${JSON.stringify(milestones || [], null, 2)}

      TASKS REGISTRY STATUS:
      ${JSON.stringify(tasks || [], null, 2)}

      BUDGET & COMMITTED COST BREAKDOWN:
      ${JSON.stringify(budget || [], null, 2)}

      RISK & EXPOSURE THREATS REGISTER:
      ${JSON.stringify(risks || [], null, 2)}

      Evaluate overall health (grade A to F), construct an insightful executive health brief, call out top critical risks (budget runs, schedule slippage, data latency, resourcing mismatches), and provide highly actionable project management directives in order of priority. Only return recommendations and risks that can be directly inferred from the provided project data.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: analysisPrompt,
      config: {
        systemInstruction: `You are an elite, senior Enterprise Project Management Officer (PMO) and strategic director. Your responses must be structured, objective, highly analytical, and tailored for steering committees. Exclude conversational pleasantries or preamble. Avoid introducing any fake or simulated data.`,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            healthGrade: {
              type: Type.STRING,
              description: 'A single character grading (A, B, C, D, or F) summarizing the overall progress and budget soundness.',
            },
            summary: {
              type: Type.STRING,
              description: 'An executive structural overview/summary of the project health status (approx 3-5 sentences), addressing burn rate and milestone delivery timelines.',
            },
            criticalRisks: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of top critical threat items identified in the data registers (minimum 2, maximum 4 elements).',
            },
            recommendations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'List of explicit prescriptive directives/next steps for the project lead or sponsor.',
            }
          },
          required: ['healthGrade', 'summary', 'criticalRisks', 'recommendations'],
        },
      },
    });

    const outputText = response.text || '{}';
    const resultObj = JSON.parse(outputText);

    // Append a live updated state timestamp
    resultObj.lastUpdated = new Date().toISOString();

    res.json(resultObj);
  } catch (error: any) {
    console.error('Gemini Project Analysis Failed:', error);
    res.status(500).json({ 
      error: 'Strategic analysis failed', 
      details: error?.message || 'Unknown server exception.' 
    });
  }
});

// API endpoint for AI Executive Summary narrative generation
app.post('/api/generate-summary', async (req: Request, res: Response) => {
  try {
    const { project, milestones, tasks, budget, risks } = req.body;

    const summaryPrompt = `
      Please compile a high-fidelity narrative Executive Summary for the board regarding the following project records:

      PROJECT META:
      Name: "${project?.name || 'Unnamed Project'}"
      Code: "${project?.code || 'PRJ-NEW'}"
      Sponsor: "${project?.sponsor || 'PMO Director'}"
      Timeline: ${project?.startDate || 'N/A'} to ${project?.endDate || 'N/A'}
      Complete Percentage: ${project?.completionPercentage ?? 0}%
      Stated Overall Status: ${project?.overallStatus || 'Planning'}

      MILESTONES REGISTER:
      ${JSON.stringify(milestones || [], null, 2)}

      TASKS REGISTER:
      ${JSON.stringify(tasks || [], null, 2)}

      BUDGET REGISTER:
      ${JSON.stringify(budget || [], null, 2)}

      RISKS REGISTER:
      ${JSON.stringify(risks || [], null, 2)}

      Task instructions: Write a comprehensive, cohesive, two-paragraph narrative executive update. 
      Paragraph 1: Synthesize the current progress, addressing schedule progress velocity, milestone completion ratios, and budget health.
      Paragraph 2: Summarize key active threat vectors (risks) and outline tactical priority directives for the program steerers.
      Use professional corporate PMO tone. Exclude markdown titles or greeting pleasantries.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: summaryPrompt,
      config: {
        systemInstruction: 'You are a veteran PMO Director. Write a highly analytical, elegant narrative executive summary in exactly two paragraphs. Do not use markdown headings, lists, or greeting pleasantries.',
      },
    });

    res.json({ summary: response.text || 'Unable to generate dynamic PMO summary.' });
  } catch (error: any) {
    console.error('Gemini Executive Summary Generation Failed:', error);
    res.status(500).json({ 
      error: 'Executive summary narrative generation failed', 
      details: error?.message || 'Server exception.' 
    });
  }
});

// Configure Vite or Static Serve middleware handling
async function setupViteOrStatic() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Express Portfolio Server running on port ${PORT}`);
  });
}

setupViteOrStatic();
