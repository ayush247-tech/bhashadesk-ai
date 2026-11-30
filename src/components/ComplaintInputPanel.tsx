import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, MicOff, Send, Trash2 } from 'lucide-react';
import type { SampleComplaint, SpeechLocale } from '../types/ticket';
import { SAMPLE_COMPLAINTS, SPEECH_LANGUAGES } from '../utils/samples';

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  isFinal: boolean;
  length: number;
  [index: number]: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: SpeechRecognitionResultLike;
  };
}

interface SpeechRecognitionErrorEventLike {
  error: string;
}

interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

interface ComplaintInputPanelProps {
  complaint: string;
  onComplaintChange: (value: string) => void;
  speechLocale: SpeechLocale;
  onSpeechLocaleChange: (locale: SpeechLocale) => void;
  onAnalyze: () => void;
  isAnalyzing: boolean;
  errorMessage: string | null;
  validationError: string | null;
}

export function ComplaintInputPanel({
  complaint,
  onComplaintChange,
  speechLocale,
  onSpeechLocaleChange,
  onAnalyze,
  isAnalyzing,
  errorMessage,
  validationError,
}: ComplaintInputPanelProps) {
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState('');
  const [voiceFeedback, setVoiceFeedback] = useState<string | null>(null);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);
  const baseTextRef = useRef<string>('');

  const speechSupported = getSpeechRecognitionCtor() !== null;

  useEffect(() => {
    return () => {
      recognitionRef.current?.abort();
    };
  }, []);

  const handleToggleVoice = () => {
    setVoiceFeedback(null);

    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript('');
      return;
    }

    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      setVoiceFeedback(
        'Web Speech API is not supported in this browser. Type or select a sample complaint below.'
      );
      return;
    }

    try {
      const recognition = new Ctor();
      recognition.lang = speechLocale;
      recognition.continuous = false;
      recognition.interimResults = true;

      baseTextRef.current = complaint.trim();

      recognition.onstart = () => {
        setIsListening(true);
        setInterimTranscript('');
      };

      recognition.onresult = (event) => {
        let finalChunk = '';
        let interimChunk = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          const text = result[0]?.transcript ?? '';
          if (result.isFinal) {
            finalChunk += text;
          } else {
            interimChunk += text;
          }
        }

        if (finalChunk.trim()) {
          const nextValue = [baseTextRef.current, finalChunk.trim()].filter(Boolean).join(' ');
          baseTextRef.current = nextValue;
          onComplaintChange(nextValue);
        }
        setInterimTranscript(interimChunk);
      };

      recognition.onerror = (event) => {
        setIsListening(false);
        setInterimTranscript('');
        if (event.error === 'not-allowed' || event.error === 'service-not-allowed') {
          setVoiceFeedback('Microphone access was denied. Enable microphone permission to dictate.');
        } else if (event.error === 'no-speech') {
          setVoiceFeedback('No speech was detected. Try speaking closer to the microphone.');
        } else if (event.error !== 'aborted') {
          setVoiceFeedback(`Voice capture error (${event.error}). You can continue typing directly.`);
        }
      };

      recognition.onend = () => {
        setIsListening(false);
        setInterimTranscript('');
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceFeedback('Could not start microphone dictation. Please type the complaint directly.');
    }
  };

  const handleSelectSample = (sample: SampleComplaint) => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      setInterimTranscript('');
    }
    setVoiceFeedback(null);
    onSpeechLocaleChange(sample.locale);
    onComplaintChange(sample.text);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAnalyze();
  };

  const activeLocaleOption = SPEECH_LANGUAGES.find((l) => l.code === speechLocale);

  return (
    <section
      id="intake"
      aria-labelledby="intake-heading"
      className="flex flex-col rounded-lg border border-[#1C2F4E] bg-[#0C172A] h-full"
    >
      <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 border-b border-[#1C2F4E] px-5 py-3.5">
        <div className="min-w-0">
          <h2 id="intake-heading" className="text-base font-semibold text-slate-50 whitespace-nowrap">
            Customer Complaint Intake
          </h2>
          <p className="mt-0.5 text-xs text-slate-400 truncate">
            Odia, Hindi, or English text &amp; voice
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <label htmlFor="speech-locale-select" className="sr-only">
            Voice input language
          </label>
          <select
            id="speech-locale-select"
            value={speechLocale}
            onChange={(e) => onSpeechLocaleChange(e.target.value as SpeechLocale)}
            disabled={isListening || isAnalyzing}
            className="h-9 rounded-md border border-[#243B61] bg-[#081224] px-2.5 text-xs font-medium text-slate-200 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 disabled:opacity-60"
          >
            {SPEECH_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.label}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={handleToggleVoice}
            disabled={isAnalyzing}
            aria-pressed={isListening}
            aria-label={isListening ? 'Stop voice dictation' : 'Start voice dictation'}
            title={
              speechSupported
                ? `Dictate in ${activeLocaleOption?.label ?? speechLocale}`
                : 'Voice input (requires Web Speech API)'
            }
            className={`inline-flex h-9 items-center gap-1.5 rounded-md border px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
              isListening
                ? 'border-red-500/60 bg-red-500/15 text-red-200 hover:bg-red-500/25'
                : 'border-[#243B61] bg-[#11203A] text-slate-200 hover:border-teal-500/50 hover:text-teal-200'
            }`}
          >
            {isListening ? (
              <>
                <MicOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Stop</span>
              </>
            ) : (
              <>
                <Mic className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Voice</span>
              </>
            )}
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col p-5 gap-3.5">
        <div className="flex flex-col">
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <label htmlFor="complaint-textarea" className="text-xs font-medium text-slate-300">
              Customer Message
            </label>
            <div className="flex items-center gap-3 text-xs text-slate-400">
              {complaint.length > 0 && (
                <button
                  type="button"
                  onClick={() => onComplaintChange('')}
                  disabled={isAnalyzing}
                  className="inline-flex items-center gap-1 text-slate-400 hover:text-slate-200 transition-colors"
                >
                  <Trash2 className="h-3 w-3" aria-hidden="true" />
                  <span>Clear</span>
                </button>
              )}
              <span className="font-mono tabular-nums">{complaint.length} / 4000</span>
            </div>
          </div>

          <textarea
            id="complaint-textarea"
            rows={5}
            value={complaint}
            onChange={(e) => onComplaintChange(e.target.value)}
            disabled={isAnalyzing}
            placeholder="Paste or speak a banking or telecom complaint in Odia (ଓଡ଼ିଆ), Hindi (हिन्दी), or English..."
            className="w-full h-[144px] resize-y rounded-md border border-[#243B61] bg-[#071020] p-3.5 text-sm leading-relaxed text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/25 disabled:opacity-60"
          />

          {isListening && (
            <p className="mt-2 text-xs text-teal-300" role="status" aria-live="polite">
              Listening ({activeLocaleOption?.label})
              {interimTranscript ? `: "${interimTranscript}"` : ' — speak clearly now...'}
            </p>
          )}

          {voiceFeedback && (
            <p className="mt-2 text-xs text-amber-300" role="status" aria-live="polite">
              {voiceFeedback}
            </p>
          )}

          {validationError && (
            <p className="mt-2 text-xs text-red-300" role="alert">
              {validationError}
            </p>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="mt-2.5 rounded-md border border-red-500/40 bg-red-500/10 px-3.5 py-2.5 text-xs text-red-200 leading-relaxed"
            >
              {errorMessage}
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 text-xs font-medium text-slate-400">
            Sample Complaints (One-Click Fill)
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {SAMPLE_COMPLAINTS.map((sample) => {
              const isSelected = complaint.trim() === sample.text.trim();
              return (
                <button
                  key={sample.id}
                  type="button"
                  onClick={() => handleSelectSample(sample)}
                  disabled={isAnalyzing}
                  className={`rounded-md border px-2.5 py-2 text-left text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    isSelected
                      ? 'border-teal-500/60 bg-teal-500/10 text-teal-200'
                      : 'border-[#22375B] bg-[#091428] text-slate-300 hover:border-teal-500/40 hover:bg-[#10203B] hover:text-slate-100'
                  }`}
                >
                  <span className="block truncate">{sample.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <button
            type="submit"
            disabled={isAnalyzing}
            className="inline-flex w-full h-11 items-center justify-center gap-2 rounded-md bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-teal-500 active:bg-teal-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2 focus-visible:ring-offset-[#0C172A] disabled:cursor-not-allowed disabled:opacity-60 whitespace-nowrap"
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Analyzing &amp; Generating Ticket...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Analyze &amp; Generate Ticket</span>
              </>
            )}
          </button>
        </div>

        {/* Compact SLA Routing Reference to balance the 2-column workbench cleanly */}
        <div className="mt-auto border-t border-[#1C2F4E] pt-3.5">
          <p className="text-xs font-medium text-slate-400 mb-2">
            Automated Routing &amp; SLA Matrix
          </p>
          <dl className="grid grid-cols-2 gap-x-4 gap-y-2 text-xs">
            <div className="flex items-baseline justify-between gap-2 border-b border-[#14233C] pb-1.5">
              <dt className="text-slate-300">Card Fraud</dt>
              <dd className="font-mono text-red-300 tabular-nums">P1 · 15m</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2 border-b border-[#14233C] pb-1.5">
              <dt className="text-slate-300">UPI / Payments</dt>
              <dd className="font-mono text-orange-300 tabular-nums">P1–P2 · 30m</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-slate-300">Network / SIM</dt>
              <dd className="font-mono text-orange-300 tabular-nums">P2 · 1h</dd>
            </div>
            <div className="flex items-baseline justify-between gap-2">
              <dt className="text-slate-300">KYC / Account</dt>
              <dd className="font-mono text-sky-300 tabular-nums">P3–P4 · 4h</dd>
            </div>
          </dl>
        </div>
      </form>
    </section>
  );
}
