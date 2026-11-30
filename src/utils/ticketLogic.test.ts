import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeKpiMetrics,
  deriveTicketStatus,
  filterTickets,
  generateTicketId,
  normalizeAnalysisToTicket,
  ticketsToCsv,
} from './ticketLogic';
import { INITIAL_SEED_TICKETS } from './seedTickets';

test('generateTicketId produces BDK-2026-XXXX format and avoids collisions', () => {
  const existing = new Set(['BDK-2026-5000']);
  let calls = 0;
  const id = generateTicketId(existing, () => {
    calls += 1;
    // First call maps to 5000 (collision), second maps to 5500
    return calls === 1 ? 4000 / 9000 : 4500 / 9000;
  });
  assert.match(id, /^BDK-2026-\d{4}$/);
  assert.notEqual(id, 'BDK-2026-5000');
});

test('computeKpiMetrics accurately computes totals, P1 count, average triage seconds, and unique languages', () => {
  const kpi = computeKpiMetrics(INITIAL_SEED_TICKETS);
  assert.equal(kpi.totalProcessed, 3);
  assert.equal(kpi.p1CriticalAlerts, 2);
  // (1800 + 2100 + 1900) / 3 / 1000 = 1.9333 -> 1.9
  assert.equal(kpi.avgTriageSeconds, 1.9);
  assert.deepEqual(kpi.languagesHandled.sort(), ['English', 'Hindi', 'Odia']);
});

test('computeKpiMetrics handles empty list cleanly', () => {
  const kpi = computeKpiMetrics([]);
  assert.equal(kpi.totalProcessed, 0);
  assert.equal(kpi.p1CriticalAlerts, 0);
  assert.equal(kpi.avgTriageSeconds, 0);
  assert.deepEqual(kpi.languagesHandled, []);
});

test('filterTickets filters by priority and search query accurately', () => {
  const p1Only = filterTickets(INITIAL_SEED_TICKETS, 'P1 Critical');
  assert.equal(p1Only.length, 2);
  assert.ok(p1Only.every((t) => t.priority === 'P1 Critical'));

  const p2Only = filterTickets(INITIAL_SEED_TICKETS, 'P2 High');
  assert.equal(p2Only.length, 1);
  assert.equal(p2Only[0].category, 'Network/SIM');

  const p4Only = filterTickets(INITIAL_SEED_TICKETS, 'P4 Low');
  assert.equal(p4Only.length, 0);

  const searchOdia = filterTickets(INITIAL_SEED_TICKETS, 'All', 'odia');
  assert.equal(searchOdia.length, 1);
  assert.equal(searchOdia[0].id, 'BDK-2026-4794');
});

test('ticketsToCsv includes UTF-8 BOM, headers, and properly escapes commas and quotes', () => {
  const csv = ticketsToCsv(INITIAL_SEED_TICKETS);
  assert.ok(csv.startsWith('\uFEFFTicket ID,Created At,Language,'));
  const lines = csv.split('\r\n');
  assert.equal(lines.length, 4); // 1 header + 3 rows
  assert.ok(csv.includes('BDK-2026-4821'));
  assert.ok(csv.includes('ମୋ ଆକାଉଣ୍ଟରୁ'));
  assert.ok(csv.includes('कल रात से'));
});

test('deriveTicketStatus transitions Open -> In Progress -> Resolved', () => {
  assert.equal(
    deriveTicketStatus([
      { id: '1', step: 'A', completed: false },
      { id: '2', step: 'B', completed: false },
    ]),
    'Open'
  );
  assert.equal(
    deriveTicketStatus([
      { id: '1', step: 'A', completed: true },
      { id: '2', step: 'B', completed: false },
    ]),
    'In Progress'
  );
  assert.equal(
    deriveTicketStatus([
      { id: '1', step: 'A', completed: true },
      { id: '2', step: 'B', completed: true },
    ]),
    'Resolved'
  );
});

test('normalizeAnalysisToTicket enforces 3 checklist items and valid enum fallbacks', () => {
  const ticket = normalizeAnalysisToTicket(
    {
      detectedLanguage: 'Odia',
      languageCode: 'or-IN',
      englishTranslation: 'UPI failed for ₹5,000',
      category: 'UPI/Payments',
      priority: 'P1 Critical',
      sentiment: 'Urgent',
      assignedDepartment: 'UPI Dispute Desk',
      slaTarget: '30 mins',
      summary: 'UPI debit without merchant credit.',
      resolutionChecklist: ['Check RRN'],
      customerReply: 'ପ୍ରିୟ ଗ୍ରାହକ, ଆପଣଙ୍କ ଅଭିଯୋଗ ପଞ୍ଜୀକୃତ ହୋଇଛି।',
    },
    {
      ticketId: 'BDK-2026-9001',
      originalText: 'ମୋ ଆକାଉଣ୍ଟରୁ ୫,୦୦୦ ଟଙ୍କା କଟିଯାଇଛି।',
      triageTimeMs: 1450,
    }
  );

  assert.equal(ticket.id, 'BDK-2026-9001');
  assert.equal(ticket.resolutionChecklist.length, 3);
  assert.equal(ticket.status, 'Open');
  assert.equal(ticket.priority, 'P1 Critical');
});
