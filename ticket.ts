export type TicketCategory =
  | 'UPI/Payments'
  | 'Card Fraud'
  | 'Network/SIM'
  | 'KYC/Account';

export type TicketPriority =
  | 'P1 Critical'
  | 'P2 High'
  | 'P3 Medium'
  | 'P4 Low';

export type TicketSentiment =
  | 'Urgent'
  | 'Frustrated'
  | 'Alarmed'
  | 'Neutral';

export type SpeechLocale = 'en-IN' | 'hi-IN' | 'or-IN';

export type PriorityFilter = 'All' | TicketPriority;

export interface ChecklistItem {
  id: string;
  step: string;
  completed: boolean;
}

export interface SupportTicket {
  id: string;
  createdAt: string;
  originalText: string;
  detectedLanguage: string;
  languageCode: SpeechLocale;
  englishTranslation: string;
  category: TicketCategory;
  priority: TicketPriority;
  sentiment: TicketSentiment;
  assignedDepartment: string;
  slaTarget: string;
  summary: string;
  resolutionChecklist: ChecklistItem[];
  customerReply: string;
  triageTimeMs: number;
  status: 'Open' | 'In Progress' | 'Resolved';
}

export interface RawGeminiAnalysis {
  detectedLanguage: string;
  languageCode: SpeechLocale;
  englishTranslation: string;
  category: TicketCategory;
  priority: TicketPriority;
  sentiment: TicketSentiment;
  assignedDepartment: string;
  slaTarget: string;
  summary: string;
  resolutionChecklist: string[];
  customerReply: string;
}

export interface KpiMetrics {
  totalProcessed: number;
  p1CriticalAlerts: number;
  avgTriageSeconds: number;
  languagesHandled: string[];
}

export interface SampleComplaint {
  id: string;
  label: string;
  languageName: string;
  locale: SpeechLocale;
  text: string;
}
