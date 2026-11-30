import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import { generateTicketId, normalizeAnalysisToTicket } from './src/utils/ticketLogic';
import type { RawGeminiAnalysis } from './src/types/ticket';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      'GEMINI_API_KEY is not configured. Please verify your API key in Settings > Secrets.'
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedLanguage: {
      type: Type.STRING,
      description:
        'Detected language of the customer complaint (e.g., Odia, Hindi, English, or other Indian vernacular language).',
    },
    languageCode: {
      type: Type.STRING,
      description: 'BCP-47 Indian locale code: must be one of "or-IN", "hi-IN", or "en-IN".',
      enum: ['or-IN', 'hi-IN', 'en-IN'],
    },
    englishTranslation: {
      type: Type.STRING,
      description:
        'Accurate, faithful English translation of the original customer complaint. If already in English, keep it crisp and faithful.',
    },
    category: {
      type: Type.STRING,
      description: 'Support category classification.',
      enum: ['UPI/Payments', 'Card Fraud', 'Network/SIM', 'KYC/Account'],
    },
    priority: {
      type: Type.STRING,
      description:
        'Incident priority. Card Fraud and live unauthorized debit are P1 Critical; failed high-value UPI debits are P1 Critical or P2 High; full network/SIM outages are P2 High; routine KYC/account queries are P3 Medium or P4 Low.',
      enum: ['P1 Critical', 'P2 High', 'P3 Medium', 'P4 Low'],
    },
    sentiment: {
      type: Type.STRING,
      description: 'Customer emotional sentiment.',
      enum: ['Urgent', 'Frustrated', 'Alarmed', 'Neutral'],
    },
    assignedDepartment: {
      type: Type.STRING,
      description:
        'Specific Indian Banking or Telecom specialist operations desk (e.g., UPI Dispute & NPCI Settlement Desk, Fraud Risk & Card Security Operations, Telecom Network NOC & SIM Care, KYC & Retail Banking Operations).',
    },
    slaTarget: {
      type: Type.STRING,
      description:
        'Resolution SLA target aligned with priority (e.g., "15 mins", "30 mins", "1 hour", "4 hours", "24 hours").',
    },
    summary: {
      type: Type.STRING,
      description:
        'Concise 1-2 sentence English operational ticket summary capturing amount, channel, impact, and customer request.',
    },
    resolutionChecklist: {
      type: Type.ARRAY,
      items: {
        type: Type.STRING,
      },
      description:
        'Exactly 3 concrete, actionable L1/L2 agent resolution steps grounded in Indian Banking (RBI/NPCI/UDIR/CMS) or Telecom (TRAI/HLR/NOC) SOPs.',
    },
    customerReply: {
      type: Type.STRING,
      description:
        'A polite, empathetic, policy-compliant customer reply written STRICTLY in the EXACT SAME language and script as the customer input (native Odia Unicode script for Odia, native Devanagari script for Hindi, English for English). Must explicitly cite the provided Ticket ID and outline clear next steps and SLA.',
    },
  },
  required: [
    'detectedLanguage',
    'languageCode',
    'englishTranslation',
    'category',
    'priority',
    'sentiment',
    'assignedDepartment',
    'slaTarget',
    'summary',
    'resolutionChecklist',
    'customerReply',
  ],
};

async function callGeminiWithRetry(
  ai: GoogleGenAI,
  complaint: string,
  ticketId: string,
  localeHint?: string
): Promise<RawGeminiAnalysis> {
  const maxAttempts = 3;
  let lastError: unknown;

  const systemInstruction = [
    'You are BhashaDesk AI, an enterprise multilingual customer support triage and resolution engine for Indian Banking and Telecom.',
    'Analyze the customer complaint and return ONLY valid JSON matching the required schema.',
    'Rules:',
    '1. Detect the true language of the complaint accurately (Odia, Hindi, English, etc.). Do not rely blindly on the optional locale hint if the script clearly indicates another language.',
    '2. Provide an accurate, natural English translation preserving currency figures (₹), timeframes, and intent.',
    '3. Classify into the exact allowed enums for category, priority, and sentiment.',
    '4. Provide exactly 3 practical, policy-compliant Agent Resolution Checklist steps grounded in Indian Banking (RBI circulars, NPCI UDIR, card hotlisting, KYC) or Telecom (HLR/VLR provisioning, tower NOC, SIM care) procedures.',
    `5. Draft a polite, reassuring, policy-compliant customer reply in the EXACT SAME language and script as the customer complaint (Odia script for Odia, Devanagari script for Hindi, English for English). Reference Ticket ID "${ticketId}" inside the reply, never promise unauthorized instant refunds outside RBI/NPCI TAT, and keep the reply concise (3-4 sentences).`,
  ].join('\n');

  const userPrompt = [
    `Ticket ID to reference in customerReply: ${ticketId}`,
    localeHint ? `Input selector locale hint: ${localeHint}` : '',
    `Customer Complaint:\n"""\n${complaint}\n"""`,
  ]
    .filter(Boolean)
    .join('\n\n');

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: MODEL_NAME,
        contents: userPrompt,
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema: ANALYSIS_RESPONSE_SCHEMA,
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        throw new Error('Gemini returned an empty response payload.');
      }

      return JSON.parse(rawText) as RawGeminiAnalysis;
    } catch (error: unknown) {
      lastError = error;
      const status =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number((error as { status?: number }).status)
          : undefined;
      const isRetryable =
        status === 429 || status === 500 || status === 502 || status === 503 || status === 504;

      if (!isRetryable || attempt === maxAttempts) {
        break;
      }

      const backoffMs = 400 * Math.pow(2, attempt - 1);
      await new Promise((resolve) => setTimeout(resolve, backoffMs));
    }
  }

  throw lastError;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', service: 'bhashadesk-ai' });
  });

  app.post('/api/analyze', async (req, res) => {
    const startedAt = Date.now();
    try {
      const complaint =
        typeof req.body?.complaint === 'string' ? req.body.complaint.trim() : '';
      const localeHint =
        typeof req.body?.localeHint === 'string' ? req.body.localeHint.trim() : undefined;
      const existingIdsArray = Array.isArray(req.body?.existingIds)
        ? req.body.existingIds.filter((id: unknown): id is string => typeof id === 'string')
        : [];

      if (!complaint) {
        return res.status(400).json({
          error: 'Please enter a customer complaint in Odia, Hindi, or English before analyzing.',
        });
      }

      if (complaint.length > 4000) {
        return res.status(400).json({
          error: 'Complaint text exceeds the 4,000-character limit. Please shorten the input.',
        });
      }

      const ai = createGeminiClient();
      const ticketId = generateTicketId(new Set(existingIdsArray));
      const rawAnalysis = await callGeminiWithRetry(ai, complaint, ticketId, localeHint);
      const triageTimeMs = Date.now() - startedAt;

      const ticket = normalizeAnalysisToTicket(rawAnalysis, {
        ticketId,
        originalText: complaint,
        triageTimeMs,
      });

      return res.status(200).json({ ticket });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Unable to analyze complaint with Gemini AI.';
      const statusCode =
        typeof error === 'object' && error !== null && 'status' in error
          ? Number((error as { status?: number }).status)
          : 500;

      if (statusCode === 400 || statusCode === 403 || message.includes('API_KEY')) {
        return res.status(statusCode === 403 ? 403 : 500).json({
          error:
            'Gemini API authentication failed. Please check your GEMINI_API_KEY in Settings > Secrets.',
        });
      }

      if (statusCode === 429 || message.includes('RESOURCE_EXHAUSTED')) {
        return res.status(429).json({
          error:
            'Gemini API rate limit reached. Please wait a few seconds and try analyzing again.',
        });
      }

      return res.status(500).json({
        error: `Analysis failed: ${message}`,
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BhashaDesk AI server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BhashaDesk AI server:', err);
  process.exit(1);
});
