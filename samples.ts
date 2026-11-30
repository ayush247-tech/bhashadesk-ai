import type { SampleComplaint, SpeechLocale } from '../types/ticket';

export interface LanguageOption {
  code: SpeechLocale;
  label: string;
  nativeLabel: string;
  shortLabel: string;
}

export const SPEECH_LANGUAGES: LanguageOption[] = [
  { code: 'en-IN', label: 'English (en-IN)', nativeLabel: 'English', shortLabel: 'English' },
  { code: 'hi-IN', label: 'Hindi (hi-IN)', nativeLabel: 'हिन्दी', shortLabel: 'Hindi' },
  { code: 'or-IN', label: 'Odia (or-IN)', nativeLabel: 'ଓଡ଼ିଆ', shortLabel: 'Odia' },
];

export const SAMPLE_COMPLAINTS: SampleComplaint[] = [
  {
    id: 'odia-upi',
    label: 'Odia: UPI Failure',
    languageName: 'Odia',
    locale: 'or-IN',
    text: 'ମୋ ଆକାଉଣ୍ଟରୁ ଆଜି ସକାଳେ UPI ରେ ୫,୦୦୦ ଟଙ୍କା କଟିଯାଇଛି, କିନ୍ତୁ ଦୋକାନୀ ପାଖକୁ ପଇସା ପହଞ୍ଚିନାହିଁ। ଦୟାକରି ଶୀଘ୍ର ମୋ ଟଙ୍କା ଫେରସ୍ତ କରନ୍ତୁ।',
  },
  {
    id: 'hindi-network',
    label: 'Hindi: Network Down',
    languageName: 'Hindi',
    locale: 'hi-IN',
    text: 'कल रात से मेरे नंबर पर नेटवर्क बिल्कुल नहीं आ रहा है और इंटरनेट भी बंद है। मुझे जरूरी काम के लिए कॉल करना है, कृपया तुरंत ठीक करें।',
  },
  {
    id: 'english-fraud',
    label: 'English: Card Fraud',
    languageName: 'English',
    locale: 'en-IN',
    text: 'I just got an SMS for a ₹14,500 international transaction on my debit card that I never made. Please block my card immediately and raise a fraud dispute.',
  },
];
