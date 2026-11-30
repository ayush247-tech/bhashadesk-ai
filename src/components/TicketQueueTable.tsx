import { Download, Search } from 'lucide-react';
import type { PriorityFilter, SupportTicket } from '../types/ticket';
import { formatShortTime } from '../utils/ticketLogic';
import { PriorityBadge } from './PriorityBadge';

const PRIORITY_FILTERS: PriorityFilter[] = [
  'All',
  'P1 Critical',
  'P2 High',
  'P3 Medium',
  'P4 Low',
];

interface TicketQueueTableProps {
  tickets: SupportTicket[];
  totalCount: number;
  selectedTicketId: string | null;
  onSelectTicket: (ticketId: string) => void;
  priorityFilter: PriorityFilter;
  onPriorityFilterChange: (filter: PriorityFilter) => void;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
  onExportCsv: () => void;
  exportNotice: string | null;
}

export function TicketQueueTable({
  tickets,
  totalCount,
  selectedTicketId,
  onSelectTicket,
  priorityFilter,
  onPriorityFilterChange,
  searchQuery,
  onSearchQueryChange,
  onExportCsv,
  exportNotice,
}: TicketQueueTableProps) {
  return (
    <section
      id="queue"
      aria-labelledby="queue-heading"
      className="rounded-lg border border-[#1C2F4E] bg-[#0C172A]"
    >
      {/* Toolbar */}
      <div className="flex flex-col gap-3 border-b border-[#1C2F4E] px-5 py-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h2 id="queue-heading" className="text-base font-semibold text-slate-50">
            Live Ticket Queue
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Showing <span className="font-mono text-slate-200 tabular-nums">{tickets.length}</span>{' '}
            of <span className="font-mono text-slate-200 tabular-nums">{totalCount}</span> processed
            tickets · Click any row to inspect resolution checklist and reply
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search Input */}
          <div className="relative min-w-[240px] flex-1 sm:flex-none">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <label htmlFor="queue-search-input" className="sr-only">
              Search tickets
            </label>
            <input
              id="queue-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
              placeholder="Search ID, language, issue..."
              className="h-9 w-full rounded-md border border-[#243B61] bg-[#081224] pl-8 pr-3 text-xs text-slate-100 placeholder:text-slate-500 focus:border-teal-400 focus:outline-none focus:ring-2 focus:ring-teal-500/25"
            />
          </div>

          {/* Export CSV */}
          <button
            type="button"
            onClick={onExportCsv}
            disabled={tickets.length === 0}
            className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[#243B61] bg-[#11203A] px-3.5 text-xs font-medium text-slate-100 transition-colors hover:border-teal-500/60 hover:text-teal-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Priority Segmented Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1C2F4E] bg-[#091325] px-5 py-2.5">
        <div
          role="group"
          aria-label="Filter tickets by priority"
          className="flex flex-wrap items-center gap-1 rounded-md bg-[#060E1C] p-1 border border-[#182945]"
        >
          {PRIORITY_FILTERS.map((filter) => {
            const active = priorityFilter === filter;
            return (
              <button
                key={filter}
                type="button"
                onClick={() => onPriorityFilterChange(filter)}
                aria-pressed={active}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  active
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-400 hover:bg-[#0F1E37] hover:text-slate-200'
                }`}
              >
                {filter}
              </button>
            );
          })}
        </div>

        {exportNotice && (
          <p className="text-xs text-teal-300" role="status" aria-live="polite">
            {exportNotice}
          </p>
        )}
      </div>

      {/* Data Table */}
      {tickets.length === 0 ? (
        <div className="px-5 py-12 text-center">
          <p className="text-sm font-medium text-slate-200">
            No tickets match the current filter
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Adjust the priority filter or search query to view all processed support tickets.
          </p>
          {(priorityFilter !== 'All' || searchQuery.trim() !== '') && (
            <button
              type="button"
              onClick={() => {
                onPriorityFilterChange('All');
                onSearchQueryChange('');
              }}
              className="mt-4 inline-flex items-center rounded-md border border-[#243B61] bg-[#11203A] px-3.5 py-2 text-xs font-medium text-slate-200 hover:border-teal-500/60 hover:text-teal-200 transition-colors"
            >
              Show all tickets
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#1C2F4E] text-xs font-medium text-slate-400">
                <th scope="col" className="py-3 pl-5 pr-3 whitespace-nowrap">
                  Ticket ID
                </th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap">
                  Language
                </th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap">
                  Category
                </th>
                <th scope="col" className="px-3 py-3 min-w-[260px]">
                  Summary
                </th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap">
                  Priority
                </th>
                <th scope="col" className="px-3 py-3 whitespace-nowrap">
                  Department
                </th>
                <th scope="col" className="px-3 py-3 text-right whitespace-nowrap">
                  SLA
                </th>
                <th scope="col" className="py-3 pl-3 pr-5 text-right whitespace-nowrap">
                  Logged
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#162642] text-xs">
              {tickets.map((ticket) => {
                const isSelected = ticket.id === selectedTicketId;
                return (
                  <tr
                    key={ticket.id}
                    data-testid={`queue-row-${ticket.id}`}
                    className={`transition-colors ${
                      isSelected ? 'bg-teal-500/10' : 'hover:bg-[#101F38]'
                    }`}
                  >
                    <td className="py-3 pl-5 pr-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket.id)}
                        className="font-mono font-semibold text-teal-300 hover:text-teal-200 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 rounded tabular-nums"
                      >
                        {ticket.id}
                      </button>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-200">
                      {ticket.detectedLanguage}
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap text-slate-200">
                      {ticket.category}
                    </td>
                    <td className="px-3 py-3 text-slate-300 max-w-[360px]">
                      <button
                        type="button"
                        onClick={() => onSelectTicket(ticket.id)}
                        className="block w-full truncate text-left hover:text-slate-100 focus-visible:outline-none focus-visible:underline"
                        title={ticket.summary}
                      >
                        {ticket.summary}
                      </button>
                    </td>
                    <td className="px-3 py-3 whitespace-nowrap">
                      <PriorityBadge priority={ticket.priority} compact />
                    </td>
                    <td className="px-3 py-3 text-slate-300 max-w-[220px] truncate" title={ticket.assignedDepartment}>
                      {ticket.assignedDepartment}
                    </td>
                    <td className="px-3 py-3 text-right font-mono text-sky-300 whitespace-nowrap tabular-nums">
                      {ticket.slaTarget}
                    </td>
                    <td className="py-3 pl-3 pr-5 text-right font-mono text-slate-400 whitespace-nowrap tabular-nums">
                      {formatShortTime(ticket.createdAt)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
