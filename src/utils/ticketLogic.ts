import type {
  ChecklistItem,
  KpiMetrics,
  PriorityFilter,
  RawGeminiAnalysis,
  SpeechLocale,
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketSentiment,
} from '../types/ticket';

export const VALID_CATEGORIES: TicketCategory[] = [
  'UPI/Payments',
  'Card Fraud',
  'Network/SIM',
  'KYC/Account',
];

export const VALID_PRIORITIES: TicketPriority[] = [
  'P1 Critical',
  'P2 High',
  'P3 Medium',
  'P4 Low',
];

export const VALID_SENTIMENTS: TicketSentiment[] = [
  'Urgent',
  'Frustrated',
  'Alarmed',
  'Neutral',
];

const VALID_LOCALES: SpeechLocale[] = ['en-IN', 'hi-IN', 'or-IN'];

export function generateTicketId(existingIds: Set<string> = new Set(), randomFn: () => number = Math.random): string {
  for (let attempt = 0; attempt < 100; attempt++) {
    const suffix = Math.floor(1000 + randomFn() * 9000);
    const candidate = `BDK-2026-${suffix}`;
    if (!existingIds.has(candidate)) {
      return candidate;
    }
  }
  const fallback = String(Date.now()).slice(-4);
  return `BDK-2026-${fallback}`;
}

export function computeKpiMetrics(tickets: SupportTicket[]): KpiMetrics {
  const totalProcessed = tickets.length;
  const p1CriticalAlerts = tickets.filter((t) => t.priority === 'P1 Critical').length;

  const avgTriageSeconds =
    totalProcessed === 0
      ? 0
      : Number(
          (
            tickets.reduce((sum, t) => sum + Math.max(0, t.triageTimeMs), 0) /
            totalProcessed /
            1000
          ).toFixed(1)
        );

  const uniqueLangs = new Set<string>();
  for (const ticket of tickets) {
    const lang = ticket.detectedLanguage.trim();
    if (lang) {
      uniqueLangs.add(lang);
    }
  }

  return {
    totalProcessed,
    p1CriticalAlerts,
    avgTriageSeconds,
    languagesHandled: Array.from(uniqueLangs),
  };
}

export function filterTickets(
  tickets: SupportTicket[],
  priorityFilter: PriorityFilter,
  searchQuery = ''
): SupportTicket[] {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  return tickets.filter((ticket) => {
    const matchesPriority = priorityFilter === 'All' || ticket.priority === priorityFilter;
    if (!matchesPriority) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }
    const searchable = [
      ticket.id,
      ticket.detectedLanguage,
      ticket.category,
      ticket.priority,
      ticket.sentiment,
      ticket.assignedDepartment,
      ticket.summary,
      ticket.englishTranslation,
      ticket.originalText,
    ]
      .join(' ')
      .toLowerCase();

    return searchable.includes(normalizedQuery);
  });
}

function escapeCsvCell(value: string | number): string {
  const raw = String(value ?? '');
  const safe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  if (/[",\r\n]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

export function ticketsToCsv(tickets: SupportTicket[]): string {
  const headers = [
    'Ticket ID',
    'Created At',
    'Language',
    'Category',
    'Priority',
    'Sentiment',
    'Assigned Department',
    'SLA Target',
    'Triage Time (s)',
    'Status',
    'Summary',
    'English Translation',
    'Original Complaint',
    'Resolution Steps',
    'Customer Reply',
  ];

  const rows = tickets.map((t) => [
    t.id,
    t.createdAt,
    t.detectedLanguage,
    t.category,
    t.priority,
    t.sentiment,
    t.assignedDepartment,
    t.slaTarget,
    (t.triageTimeMs / 1000).toFixed(1),
    t.status,
    t.summary,
    t.englishTranslation,
    t.originalText,
    t.resolutionChecklist.map((item, idx) => `${idx + 1}. ${item.step}`).join(' | '),
    t.customerReply,
  ]);

  const lines = [headers, ...rows].map((row) => row.map(escapeCsvCell).join(','));
  // Prepend UTF-8 BOM so Excel renders Odia and Devanagari scripts cleanly
  return '\uFEFF' + lines.join('\r\n');
}

export function deriveTicketStatus(checklist: ChecklistItem[]): SupportTicket['status'] {
  if (checklist.length === 0) return 'Open';
  const completedCount = checklist.filter((item) => item.completed).length;
  if (completedCount === 0) return 'Open';
  if (completedCount === checklist.length) return 'Resolved';
  return 'In Progress';
}

export function normalizeAnalysisToTicket(
  raw: RawGeminiAnalysis,
  opts: {
    ticketId: string;
    originalText: string;
    triageTimeMs: number;
    createdAt?: string;
  }
): SupportTicket {
  const category = VALID_CATEGORIES.includes(raw.category) ? raw.category : 'KYC/Account';
  const priority = VALID_PRIORITIES.includes(raw.priority) ? raw.priority : 'P2 High';
  const sentiment = VALID_SENTIMENTS.includes(raw.sentiment) ? raw.sentiment : 'Urgent';
  const languageCode = VALID_LOCALES.includes(raw.languageCode) ? raw.languageCode : 'en-IN';

  const rawSteps = Array.isArray(raw.resolutionChecklist)
    ? raw.resolutionChecklist.map((s) => String(s).trim()).filter(Boolean)
    : [];

  const checklistSteps = rawSteps.slice(0, 3);
  while (checklistSteps.length < 3) {
    checklistSteps.push(
      checklistSteps.length === 0
        ? 'Verify customer identity and fetch recent transaction or service telemetry.'
        : checklistSteps.length === 1
        ? 'Log compliance dispute or incident record with internal operations desk.'
        : 'Confirm remediation status and notify customer via preferred vernacular channel.'
    );
  }

  return {
    id: opts.ticketId,
    createdAt: opts.createdAt ?? new Date().toISOString(),
    originalText: opts.originalText.trim(),
    detectedLanguage: raw.detectedLanguage?.trim() || 'English',
    languageCode,
    englishTranslation: raw.englishTranslation?.trim() || opts.originalText.trim(),
    category,
    priority,
    sentiment,
    assignedDepartment: raw.assignedDepartment?.trim() || 'Customer Support Operations',
    slaTarget: raw.slaTarget?.trim() || (priority === 'P1 Critical' ? '15 mins' : '2 hours'),
    summary: raw.summary?.trim() || 'Customer support issue triaged for resolution.',
    resolutionChecklist: checklistSteps.map((step, idx) => ({
      id: `${opts.ticketId}-step-${idx + 1}`,
      step,
      completed: false,
    })),
    customerReply: raw.customerReply?.trim() || '',
    triageTimeMs: Math.max(100, Math.round(opts.triageTimeMs)),
    status: 'Open',
  };
}

export function formatShortTime(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
}
