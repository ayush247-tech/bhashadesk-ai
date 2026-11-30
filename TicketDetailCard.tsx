import { useState } from 'react';
import { Check, CheckSquare, Copy, Square } from 'lucide-react';
import type { SupportTicket } from '../types/ticket';
import { formatShortTime } from '../utils/ticketLogic';
import { PriorityBadge } from './PriorityBadge';

interface TicketDetailCardProps {
  ticket: SupportTicket | null;
  isAnalyzing: boolean;
  onToggleChecklistItem: (ticketId: string, itemId: string) => void;
}

export function TicketDetailCard({
  ticket,
  isAnalyzing,
  onToggleChecklistItem,
}: TicketDetailCardProps) {
  const [copiedTicketId, setCopiedTicketId] = useState<string | null>(null);

  const handleCopyReply = async () => {
    if (!ticket?.customerReply) return;
    try {
      await navigator.clipboard.writeText(ticket.customerReply);
      setCopiedTicketId(ticket.id);
      window.setTimeout(() => {
        setCopiedTicketId((prev) => (prev === ticket.id ? null : prev));
      }, 2000);
    } catch {
      // Fallback copy via textarea
      const textarea = document.createElement('textarea');
      textarea.value = ticket.customerReply;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedTicketId(ticket.id);
      window.setTimeout(() => {
        setCopiedTicketId((prev) => (prev === ticket.id ? null : prev));
      }, 2000);
    }
  };

  if (isAnalyzing) {
    return (
      <section
        id="active-ticket"
        aria-label="Analyzing customer complaint"
        aria-busy="true"
        className="flex flex-col rounded-lg border border-[#1C2F4E] bg-[#0C172A] h-full"
      >
        <div className="flex items-center justify-between border-b border-[#1C2F4E] px-5 py-4">
          <div className="space-y-1.5">
            <div className="h-4 w-44 rounded bg-[#162744] animate-pulse" />
            <div className="h-3 w-64 rounded bg-[#12203A] animate-pulse" />
          </div>
          <div className="h-6 w-24 rounded bg-[#162744] animate-pulse" />
        </div>
        <div className="p-5 space-y-5 flex-1">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[0, 1, 2, 3].map((slot) => (
              <div key={slot} className="space-y-1.5">
                <div className="h-3 w-16 rounded bg-[#12203A] animate-pulse" />
                <div className="h-4 w-28 rounded bg-[#162744] animate-pulse" />
              </div>
            ))}
          </div>
          <div className="h-20 rounded bg-[#112039] animate-pulse" />
          <div className="space-y-2.5">
            <div className="h-4 w-48 rounded bg-[#162744] animate-pulse" />
            <div className="h-9 rounded bg-[#112039] animate-pulse" />
            <div className="h-9 rounded bg-[#112039] animate-pulse" />
            <div className="h-9 rounded bg-[#112039] animate-pulse" />
          </div>
          <div className="h-24 rounded bg-[#112039] animate-pulse" />
        </div>
      </section>
    );
  }

  if (!ticket) {
    return (
      <section
        id="active-ticket"
        aria-label="Ticket analysis output"
        className="flex flex-col items-center justify-center rounded-lg border border-[#1C2F4E] bg-[#0C172A] p-8 text-center h-full min-h-[420px]"
      >
        <h2 className="text-base font-semibold text-slate-200">No Ticket Selected</h2>
        <p className="mt-1.5 max-w-md text-sm text-slate-400">
          Submit a complaint on the left or pick any sample complaint to generate a structured
          support ticket, agent checklist, and vernacular customer reply.
        </p>
      </section>
    );
  }

  const completedSteps = ticket.resolutionChecklist.filter((s) => s.completed).length;
  const isCopied = copiedTicketId === ticket.id;

  return (
    <section
      id="active-ticket"
      aria-labelledby="ticket-detail-heading"
      data-testid="active-ticket-card"
      className="flex flex-col rounded-lg border border-[#1C2F4E] bg-[#0C172A] h-full"
    >
      {/* Ticket Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#1C2F4E] px-5 py-4">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <h2
              id="ticket-detail-heading"
              data-testid="active-ticket-id"
              className="font-mono text-base font-semibold text-slate-50 tabular-nums"
            >
              {ticket.id}
            </h2>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-sm font-medium text-teal-300">{ticket.category}</span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span className="text-xs text-slate-400 font-mono tabular-nums">
              {formatShortTime(ticket.createdAt)} · {(ticket.triageTimeMs / 1000).toFixed(1)}s
              triage
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            {ticket.assignedDepartment}
            <span aria-hidden="true" className="mx-1.5 text-slate-600">
              ·
            </span>
            Status: <span className="text-slate-200">{ticket.status}</span>
          </p>
        </div>

        <PriorityBadge priority={ticket.priority} />
      </div>

      {/* Metadata Strip (Zero-pill structured text grid) */}
      <dl className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-b border-[#1C2F4E] bg-[#091325] px-5 py-3.5 text-xs">
        <div>
          <dt className="text-slate-400">Detected Language</dt>
          <dd className="mt-0.5 font-medium text-slate-100" data-testid="active-ticket-language">
            {ticket.detectedLanguage}{' '}
            <span className="font-mono text-[11px] text-slate-400">({ticket.languageCode})</span>
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">Customer Sentiment</dt>
          <dd className="mt-0.5 font-medium text-slate-100">{ticket.sentiment}</dd>
        </div>
        <div>
          <dt className="text-slate-400">SLA Target</dt>
          <dd className="mt-0.5 font-mono font-medium text-sky-300 tabular-nums">
            {ticket.slaTarget}
          </dd>
        </div>
        <div>
          <dt className="text-slate-400">Checklist Progress</dt>
          <dd className="mt-0.5 font-mono font-medium text-slate-100 tabular-nums">
            {completedSteps} / {ticket.resolutionChecklist.length} steps
          </dd>
        </div>
      </dl>

      {/* Body Content */}
      <div className="flex flex-1 flex-col divide-y divide-[#1C2F4E]">
        {/* Summary & Translation */}
        <div className="px-5 py-4 space-y-3.5">
          <div>
            <h3 className="text-xs font-semibold text-slate-400">Executive Summary</h3>
            <p className="mt-1 text-sm leading-relaxed text-slate-100">{ticket.summary}</p>
          </div>

          {ticket.languageCode === 'en-IN' &&
          ticket.originalText.trim() === ticket.englishTranslation.trim() ? (
            <div className="pt-0.5">
              <h4 className="text-xs font-medium text-slate-400">
                Original Complaint ({ticket.detectedLanguage})
              </h4>
              <p className="mt-1 text-xs leading-relaxed text-slate-300">{ticket.originalText}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-0.5">
              <div>
                <h4 className="text-xs font-medium text-slate-400">
                  Original Complaint ({ticket.detectedLanguage})
                </h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-300">{ticket.originalText}</p>
              </div>
              <div>
                <h4 className="text-xs font-medium text-slate-400">English Translation</h4>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {ticket.englishTranslation}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* 3-Step Agent Resolution Checklist */}
        <div className="px-5 py-4">
          <div className="flex items-center justify-between gap-2 mb-2.5">
            <h3 className="text-xs font-semibold text-slate-400">
              Agent Resolution Checklist (3 Steps)
            </h3>
            <span className="text-xs text-slate-500">Click step to mark complete</span>
          </div>

          <ol className="space-y-2">
            {ticket.resolutionChecklist.map((item, idx) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => onToggleChecklistItem(ticket.id, item.id)}
                  aria-pressed={item.completed}
                  className={`flex w-full items-start gap-2.5 rounded-md border px-3 py-2 text-left text-xs leading-relaxed transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                    item.completed
                      ? 'border-teal-500/30 bg-teal-500/10 text-slate-400 line-through'
                      : 'border-[#1C2F4E] bg-[#081224] text-slate-200 hover:border-[#2B4674]'
                  }`}
                >
                  {item.completed ? (
                    <CheckSquare
                      className="mt-0.5 h-4 w-4 shrink-0 text-teal-400"
                      aria-hidden="true"
                    />
                  ) : (
                    <Square
                      className="mt-0.5 h-4 w-4 shrink-0 text-slate-500"
                      aria-hidden="true"
                    />
                  )}
                  <span>
                    <span className="font-mono text-slate-400 mr-1.5">0{idx + 1}.</span>
                    {item.step}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* Policy-Compliant Vernacular Customer Reply */}
        <div className="px-5 py-4 bg-[#091325] rounded-b-lg">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
            <h3 className="text-xs font-semibold text-teal-300">
              Policy-Compliant Customer Reply ({ticket.detectedLanguage})
            </h3>
            <button
              type="button"
              onClick={handleCopyReply}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#243B61] bg-[#0E1C34] px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-teal-500/60 hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 whitespace-nowrap shrink-0"
            >
              {isCopied ? (
                <>
                  <Check className="h-3.5 w-3.5 text-teal-400" aria-hidden="true" />
                  <span className="text-teal-300">Copied Reply</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Copy Reply</span>
                </>
              )}
            </button>
          </div>
          <p
            data-testid="customer-reply-text"
            className="text-sm leading-relaxed text-slate-100 whitespace-pre-line"
          >
            {ticket.customerReply}
          </p>
        </div>
      </div>
    </section>
  );
}
