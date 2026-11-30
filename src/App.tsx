import { useEffect, useMemo, useState } from 'react';
import { Download } from 'lucide-react';
import type { PriorityFilter, SpeechLocale, SupportTicket } from './types/ticket';
import {
  computeKpiMetrics,
  deriveTicketStatus,
  filterTickets,
  ticketsToCsv,
} from './utils/ticketLogic';
import { INITIAL_SEED_TICKETS, loadSavedTickets, saveTickets } from './utils/seedTickets';
import { KpiBar } from './components/KpiBar';
import { ComplaintInputPanel } from './components/ComplaintInputPanel';
import { TicketDetailCard } from './components/TicketDetailCard';
import { TicketQueueTable } from './components/TicketQueueTable';

export default function App() {
  const [tickets, setTickets] = useState<SupportTicket[]>(() => loadSavedTickets());
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(() => {
    const initial = loadSavedTickets();
    return initial[0]?.id ?? null;
  });

  const [complaint, setComplaint] = useState<string>('');
  const [speechLocale, setSpeechLocale] = useState<SpeechLocale>('or-IN');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const [priorityFilter, setPriorityFilter] = useState<PriorityFilter>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  useEffect(() => {
    saveTickets(tickets);
  }, [tickets]);

  const kpiMetrics = useMemo(() => computeKpiMetrics(tickets), [tickets]);

  const filteredTickets = useMemo(
    () => filterTickets(tickets, priorityFilter, searchQuery),
    [tickets, priorityFilter, searchQuery]
  );

  const activeTicket = useMemo(() => {
    if (!selectedTicketId) return tickets[0] ?? null;
    return tickets.find((t) => t.id === selectedTicketId) ?? tickets[0] ?? null;
  }, [tickets, selectedTicketId]);

  const handleComplaintChange = (value: string) => {
    setComplaint(value);
    if (validationError && value.trim()) {
      setValidationError(null);
    }
    if (errorMessage) {
      setErrorMessage(null);
    }
  };

  const handleAnalyze = async () => {
    const trimmed = complaint.trim();
    if (!trimmed) {
      setValidationError(
        'Please enter a customer complaint or select one of the sample complaints before analyzing.'
      );
      return;
    }

    setValidationError(null);
    setErrorMessage(null);
    setIsAnalyzing(true);

    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          complaint: trimmed,
          localeHint: speechLocale,
          existingIds: tickets.map((t) => t.id),
        }),
      });

      const payload = (await response.json()) as { ticket?: SupportTicket; error?: string };

      if (!response.ok || !payload.ticket) {
        throw new Error(
          payload.error || 'The analysis service returned an unexpected response. Please retry.'
        );
      }

      const newTicket = payload.ticket;
      setTickets((prev) => [newTicket, ...prev]);
      setSelectedTicketId(newTicket.id);
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to reach the triage analysis service. Please try again.';
      setErrorMessage(msg);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleToggleChecklistItem = (ticketId: string, itemId: string) => {
    setTickets((prev) =>
      prev.map((ticket) => {
        if (ticket.id !== ticketId) return ticket;
        const updatedChecklist = ticket.resolutionChecklist.map((item) =>
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        return {
          ...ticket,
          resolutionChecklist: updatedChecklist,
          status: deriveTicketStatus(updatedChecklist),
        };
      })
    );
  };

  const handleExportCsv = () => {
    const rowsToExport = filteredTickets.length > 0 ? filteredTickets : tickets;
    if (rowsToExport.length === 0) return;

    const csvContent = ticketsToCsv(rowsToExport);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.setAttribute('download', `bhashadesk-tickets-${dateStamp}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    setExportNotice(`Exported ${rowsToExport.length} ticket${rowsToExport.length === 1 ? '' : 's'} to CSV`);
    window.setTimeout(() => {
      setExportNotice(null);
    }, 3000);
  };

  const handleSelectTicket = (ticketId: string) => {
    setSelectedTicketId(ticketId);
    const el = document.getElementById('active-ticket');
    if (el && window.innerWidth < 1024) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleResetDemo = () => {
    setTickets(INITIAL_SEED_TICKETS);
    setSelectedTicketId(INITIAL_SEED_TICKETS[0]?.id ?? null);
    setPriorityFilter('All');
    setSearchQuery('');
    setComplaint('');
    setErrorMessage(null);
    setValidationError(null);
  };

  return (
    <div className="min-h-screen bg-[#070F1D] text-slate-100 flex flex-col">
      {/* Top Bar Contract: 3 clean zones separated by gap-8 */}
      <header className="sticky top-0 z-30 border-b border-[#1A2C4A] bg-[#070F1D]/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#top"
            className="text-lg font-bold tracking-tight text-slate-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded"
          >
            BhashaDesk <span className="text-teal-400">AI</span>
          </a>

          <nav
            aria-label="Workspace sections"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400"
          >
            <a
              href="#intake"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Complaint Intake
            </a>
            <a
              href="#active-ticket"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Active Ticket
            </a>
            <a
              href="#queue"
              className="hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              Live Queue
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={tickets.length === 0}
              className="inline-flex items-center gap-1.5 rounded-md border border-[#243B61] bg-[#0E1B33] px-3.5 py-2 text-xs font-medium text-slate-100 transition-colors hover:border-teal-500/60 hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="mx-auto w-full max-w-[1440px] flex-1 px-4 py-4 sm:px-6 lg:px-8 space-y-4">
        {/* Workspace Context Heading */}
        <div className="flex flex-col gap-0.5 sm:flex-row sm:items-baseline sm:justify-between">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-50 [text-wrap:balance]">
            Vernacular Support-to-Ticket &amp; Resolution Desk
          </h1>
          <p className="text-xs text-slate-400 whitespace-nowrap">
            Indian Banking &amp; Telecom · Odia, Hindi &amp; English · TCS Technology Day 2026
          </p>
        </div>

        {/* Top KPI Bar */}
        <KpiBar metrics={kpiMetrics} />

        {/* 2-Column Triage Workbench */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <ComplaintInputPanel
              complaint={complaint}
              onComplaintChange={handleComplaintChange}
              speechLocale={speechLocale}
              onSpeechLocaleChange={setSpeechLocale}
              onAnalyze={handleAnalyze}
              isAnalyzing={isAnalyzing}
              errorMessage={errorMessage}
              validationError={validationError}
            />
          </div>

          <div className="lg:col-span-7 flex flex-col">
            <TicketDetailCard
              ticket={activeTicket}
              isAnalyzing={isAnalyzing}
              onToggleChecklistItem={handleToggleChecklistItem}
            />
          </div>
        </div>

        {/* Live Ticket Queue Table */}
        <TicketQueueTable
          tickets={filteredTickets}
          totalCount={tickets.length}
          selectedTicketId={activeTicket?.id ?? null}
          onSelectTicket={handleSelectTicket}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          onExportCsv={handleExportCsv}
          exportNotice={exportNotice}
        />
      </main>

      {/* Quiet Enterprise Footer */}
      <footer className="border-t border-[#162642] mt-6">
        <div className="mx-auto flex flex-col sm:flex-row max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8 text-xs text-slate-500">
          <p>BhashaDesk AI · Enterprise Multilingual Support Agent · TCS Technology Day 2026</p>
          <button
            type="button"
            onClick={handleResetDemo}
            className="text-slate-400 hover:text-slate-200 transition-colors underline-offset-4 hover:underline"
          >
            Reset demo queue
          </button>
        </div>
      </footer>
    </div>
  );
}
