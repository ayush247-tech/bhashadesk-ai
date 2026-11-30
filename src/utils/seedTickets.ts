import type { SupportTicket } from '../types/ticket';

export const STORAGE_KEY = 'bhashadesk_ai_tickets_v1';

export const INITIAL_SEED_TICKETS: SupportTicket[] = [
  {
    id: 'BDK-2026-4821',
    createdAt: '2026-11-29T09:42:00.000Z',
    originalText:
      'I just got an SMS for a ₹14,500 international transaction on my debit card that I never made. Please block my card immediately and raise a fraud dispute.',
    detectedLanguage: 'English',
    languageCode: 'en-IN',
    englishTranslation:
      'I just got an SMS for a ₹14,500 international transaction on my debit card that I never made. Please block my card immediately and raise a fraud dispute.',
    category: 'Card Fraud',
    priority: 'P1 Critical',
    sentiment: 'Alarmed',
    assignedDepartment: 'Fraud Risk & Card Security Operations',
    slaTarget: '15 mins',
    summary:
      'Unauthorized ₹14,500 international debit card transaction reported via SMS alert; customer requests immediate card hotlisting and fraud dispute.',
    resolutionChecklist: [
      {
        id: 'BDK-2026-4821-step-1',
        step: 'Immediately hotlist the debit card and disable international/e-commerce channels in Card Management System.',
        completed: true,
      },
      {
        id: 'BDK-2026-4821-step-2',
        step: 'Register zero-liability fraud chargeback under RBI Customer Protection circular and issue provisional shadow credit.',
        completed: false,
      },
      {
        id: 'BDK-2026-4821-step-3',
        step: 'Initiate replacement debit card dispatch and send SMS confirmation of card block and dispute reference.',
        completed: false,
      },
    ],
    customerReply:
      'Dear Customer, thank you for alerting us immediately. We have logged your critical fraud report under Ticket ID BDK-2026-4821. Our Card Security team is blocking your debit card right away to prevent any further unauthorized usage and raising a formal international transaction dispute for ₹14,500. Under RBI zero-liability guidelines, you will receive an SMS confirmation within 15 minutes with your dispute reference and card replacement details.',
    triageTimeMs: 1800,
    status: 'In Progress',
  },
  {
    id: 'BDK-2026-4794',
    createdAt: '2026-11-29T09:18:00.000Z',
    originalText:
      'ମୋ ଆକାଉଣ୍ଟରୁ ଆଜି ସକାଳେ UPI ରେ ୫,୦୦୦ ଟଙ୍କା କଟିଯାଇଛି, କିନ୍ତୁ ଦୋକାନୀ ପାଖକୁ ପଇସା ପହଞ୍ଚିନାହିଁ। ଦୟାକରି ଶୀଘ୍ର ମୋ ଟଙ୍କା ଫେରସ୍ତ କରନ୍ତୁ।',
    detectedLanguage: 'Odia',
    languageCode: 'or-IN',
    englishTranslation:
      '₹5,000 was debited from my account via UPI this morning, but the money has not reached the merchant. Please refund my money quickly.',
    category: 'UPI/Payments',
    priority: 'P1 Critical',
    sentiment: 'Urgent',
    assignedDepartment: 'UPI Dispute & NPCI Settlement Desk',
    slaTarget: '30 mins',
    summary:
      'Failed UPI merchant transfer of ₹5,000 debited from customer account this morning without beneficiary credit; urgent reversal requested.',
    resolutionChecklist: [
      {
        id: 'BDK-2026-4794-step-1',
        step: 'Retrieve 12-digit UPI RRN from Core Banking ledger and verify NPCI switch settlement status (Deemed Approved vs. Failed).',
        completed: false,
      },
      {
        id: 'BDK-2026-4794-step-2',
        step: 'File UDIR (UPI Dispute & Issue Resolution) auto-reversal ticket with NPCI if funds are not settled to merchant.',
        completed: false,
      },
      {
        id: 'BDK-2026-4794-step-3',
        step: 'Track T+1 working day auto-reversal per RBI TAT guidelines and trigger SMS/Odia status confirmation upon credit.',
        completed: false,
      },
    ],
    customerReply:
      'ପ୍ରିୟ ଗ୍ରାହକ, ଆପଣଙ୍କ ଅସୁବିଧା ପାଇଁ ଆମେ ଦୁଃଖିତ। ଆପଣଙ୍କ ₹୫,୦୦୦ UPI ଦେଣନେଣ ଅଭିଯୋଗ ଟିକେଟ୍ ନମ୍ବର BDK-2026-4794 ଭାବରେ ପଞ୍ଜୀକୃତ ହୋଇଛି। ଆମର UPI ସମାଧାନ ଟିମ୍ NPCI ମାଧ୍ୟମରେ ଏହି ଦେଣନେଣର ସ୍ଥିତି ଯାଞ୍ଚ କରୁଛନ୍ତି। ଯଦି ଟଙ୍କା ଦୋକାନୀଙ୍କ ଆକାଉଣ୍ଟରେ ଜମା ହୋଇନଥାଏ, ତେବେ RBI ନିୟମ ଅନୁଯାୟୀ T+1 କାର୍ଯ୍ୟଦିବସ ମଧ୍ୟରେ ଆପଣଙ୍କ ଆକାଉଣ୍ଟକୁ ସ୍ୱୟଂଚାଳିତ ଭାବେ ଫେରସ୍ତ କରାଯିବ।',
    triageTimeMs: 2100,
    status: 'Open',
  },
  {
    id: 'BDK-2026-4760',
    createdAt: '2026-11-29T08:51:00.000Z',
    originalText:
      'कल रात से मेरे नंबर पर नेटवर्क बिल्कुल नहीं आ रहा है और इंटरनेट भी बंद है। मुझे जरूरी काम के लिए कॉल करना है, कृपया तुरंत ठीक करें।',
    detectedLanguage: 'Hindi',
    languageCode: 'hi-IN',
    englishTranslation:
      'Since last night there has been no network signal at all on my number and the internet is also down. I need to make an urgent work call, please fix it immediately.',
    category: 'Network/SIM',
    priority: 'P2 High',
    sentiment: 'Frustrated',
    assignedDepartment: 'Telecom Network NOC & SIM Care',
    slaTarget: '1 hour',
    summary:
      'Complete voice and mobile data outage since previous night on customer mobile number; blocking urgent work calls.',
    resolutionChecklist: [
      {
        id: 'BDK-2026-4760-step-1',
        step: 'Run HLR/VLR subscriber provisioning check and inspect local eNodeB/gNodeB tower outage alerts for customer circle.',
        completed: false,
      },
      {
        id: 'BDK-2026-4760-step-2',
        step: 'Verify SIM bar status, eKYC suspension flags, and perform remote network latch refresh.',
        completed: false,
      },
      {
        id: 'BDK-2026-4760-step-3',
        step: 'Escalate to regional RF NOC if cell-site degradation is detected and notify customer in Hindi with restoration ETA.',
        completed: false,
      },
    ],
    customerReply:
      'प्रिय ग्राहक, कल रात से नेटवर्क और इंटरनेट सेवा बाधित होने के कारण हुई असुविधा के लिए हमें खेद है। आपकी शिकायत टिकट संख्या BDK-2026-4760 के तहत उच्च प्राथमिकता में दर्ज कर ली गई है। हमारी नेटवर्क ऑपरेशंस टीम आपके क्षेत्र के टावर और सिम प्रोविजनिंग की तुरंत जांच कर रही है। हम अगले 1 घंटे के भीतर सेवा बहाल करने और आपको SMS द्वारा अपडेट देने के लिए प्रयासरत हैं।',
    triageTimeMs: 1900,
    status: 'Open',
  },
];

export function loadSavedTickets(): SupportTicket[] {
  if (typeof window === 'undefined') return INITIAL_SEED_TICKETS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return INITIAL_SEED_TICKETS;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed as SupportTicket[];
    }
    return INITIAL_SEED_TICKETS;
  } catch {
    return INITIAL_SEED_TICKETS;
  }
}

export function saveTickets(tickets: SupportTicket[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(tickets));
  } catch {
    // Ignore storage quota issues
  }
}
