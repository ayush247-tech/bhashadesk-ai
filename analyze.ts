import { GoogleGenAI, Type } from '@google/genai';
import { generateTicketId, normalizeAnalysisToTicket } from '../src/utils/ticketLogic.js';
import type { RawGeminiAnalysis } from '../src/types/ticket.js';

const MODEL_NAME = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const ANALYSIS_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    detectedLanguage: { type: Type.STRING },
    languageCode: { type: Type.STRING, enum: ['or-IN', 'hi-IN', 'en-IN'] },
    englishTranslation: { type: Type.STRING },
    category: {
      type: Type.STRING,
      enum: ['UPI/Payments', 'Card Fraud', 'Network/SIM', 'KYC/Account'],
    },
    priority: {
      type: Type.STRING,
      enum: ['P1 Critical', 'P2 High', 'P3 Medium', 'P4 Low'],
    },
    sentiment: {
      type: Type.STRING,
      enum: ['Urgent', 'Frustrated', 'Alarmed', 'Neutral'],
    },
    assignedDepartment: { type: Type.STRING },
    slaTarget: { type: Type.STRING },
    summary: { type: Type.STRING },
    resolutionChecklist: { type: Type.ARRAY, items: { type: Type.STRING } },
    customerReply: { type: Type.STRING },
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

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const startedAt = Date.now();
  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
    const complaint = typeof body.complaint === 'string' ? body.complaint.trim() : '';
    const localeHint = typeof body.localeHint === 'string' ? body.localeHint.trim() : undefined;
    const existingIdsArray = Array.isArray(body.existingIds)
      ? body.existingIds.filter((id: unknown): id is string => typeof id === 'string')
      : [];

    if (!complaint) {
      return res.status(400).json({
        error: 'Please enter a customer complaint in Odia, Hindi, or English before analyzing.',
      });
    }

    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is not configured in Vercel Environment Variables.',
      });
    }

    const ai = new GoogleGenAI({ apiKey });
    const ticketId = generateTicketId(new Set(existingIdsArray));

    const systemInstruction = [
      'You are BhashaDesk AI, an enterprise multilingual customer support triage and resolution engine for Indian Banking and Telecom.',
      'Analyze the customer complaint and return ONLY valid JSON matching the required schema.',
      'Rules:',
      '1. Detect the true language accurately (Odia, Hindi, English).',
      '2. Provide an accurate, natural English translation preserving currency figures (₹), timeframes, and intent.',
      '3. Classify into the exact allowed enums for category, priority, and sentiment.',
      '4. Provide exactly 3 practical, policy-compliant Agent Resolution Checklist steps grounded in Indian Banking (RBI circulars, NPCI UDIR, card hotlisting, KYC) or Telecom (HLR/VLR provisioning, tower NOC, SIM care).',
      `5. Draft a polite, reassuring, policy-compliant customer reply in the EXACT SAME language and script as the customer complaint (Odia Unicode for Odia, Devanagari for Hindi, English for English). Reference Ticket ID "${ticketId}" inside the reply, keep it concise (3-4 sentences).`,
    ].join('\n');

    const userPrompt = [
      `Ticket ID to reference in customerReply: ${ticketId}`,
      localeHint ? `Input selector locale hint: ${localeHint}` : '',
      `Customer Complaint:\n"""\n${complaint}\n"""`,
    ]
      .filter(Boolean)
      .join('\n\n');

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: userPrompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: ANALYSIS_RESPONSE_SCHEMA,
      },
    });

    const rawText = (response.text ?? '').trim();
    const rawAnalysis = JSON.parse(rawText) as RawGeminiAnalysis;
    const ticket = normalizeAnalysisToTicket(rawAnalysis, {
      ticketId,
      originalText: complaint,
      triageTimeMs: Date.now() - startedAt,
    });

    return res.status(200).json({ ticket });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Unable to analyze complaint with Gemini AI.';
    return res.status(500).json({ error: `Analysis failed: ${message}` });
  }
}
