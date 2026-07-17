import { useState } from "react";
import { FileText, Printer, Trash2 } from "lucide-react";
import type { SavedReport } from "@/lib/types";
import { uid } from "@/lib/types";
import { useStore } from "@/store/AppStore";
import { Card, CardTitle, EmptyNote, Field, Modal, PillButton, inputCls } from "@/components/ui";
import { countByStatus, DAY_CREDIT } from "@/lib/attendance";
import { formatHalf, todayISO } from "@/lib/dates";

export function ReportsPage() {
  const { state, canEdit, addReport, removeReport } = useStore();
  const year = new Date().getFullYear();
  const [start, setStart] = useState(state.settings.firstDayISO ?? `${year}-01-01`);
  const [end, setEnd] = useState(todayISO());
  const [viewing, setViewing] = useState<SavedReport | null>(null);

  const generate = () => {
    const counts = countByStatus(state.attendance, start, end);
    const credited =
      counts.whole * DAY_CREDIT.whole + counts.half * DAY_CREDIT.half;

    const report: SavedReport = {
      id: uid(),
      createdISO: todayISO(),
      startISO: start,
      endISO: end,
      wholeDays: counts.whole,
      halfDays: counts.half,
      offDays: counts.off,
      creditedDays: credited,
      perStudent: state.students.map((s) => {
        const books = state.books.filter((b) => b.studentId === s.id);
        const bySubject = new Map<string, string[]>();
        for (const b of books) {
          const list = bySubject.get(b.subject) ?? [];
          list.push(b.author ? `${b.title} (${b.author})` : b.title);
          bySubject.set(b.subject, list);
        }
        return {
          studentName: s.name,
          yearLabel: s.yearLabel,
          subjects: [...bySubject.entries()].map(([subject, list]) => ({
            subject,
            books: list,
          })),
        };
      }),
    };
    addReport(report);
    setViewing(report);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-3xl font-semibold text-pine">Reports</h1>
        <p className="text-ink-soft mt-1">
          Printable summaries of attendance and the subjects and books covered.
        </p>
      </div>

      {canEdit && (
        <Card>
          <CardTitle title="Generate a report" />
          <div className="grid sm:grid-cols-3 gap-x-3 items-end">
            <Field label="From">
              <input type="date" className={inputCls} value={start} onChange={(e) => setStart(e.target.value)} />
            </Field>
            <Field label="To">
              <input type="date" className={inputCls} value={end} onChange={(e) => setEnd(e.target.value)} />
            </Field>
            <div className="mb-3">
              <PillButton tone="pine" onClick={generate} className="w-full">
                <span className="inline-flex items-center gap-1.5"><FileText size={15} /> Generate report</span>
              </PillButton>
            </div>
          </div>
        </Card>
      )}

      <Card>
        <CardTitle title="Past reports" />
        {state.reports.length === 0 ? (
          <EmptyNote>No reports yet.</EmptyNote>
        ) : (
          <ul className="divide-y divide-line">
            {state.reports.map((r) => (
              <li key={r.id} className="flex items-center justify-between gap-3 py-3">
                <button
                  type="button"
                  onClick={() => setViewing(r)}
                  className="text-left min-w-0"
                >
                  <p className="text-sm font-bold text-ink">
                    {r.startISO} → {r.endISO}
                  </p>
                  <p className="text-xs text-ink-soft">
                    {formatHalf(r.creditedDays)} credited days · generated {r.createdISO}
                  </p>
                </button>
                <div className="flex items-center gap-1 shrink-0">
                  <PillButton tone="moss" onClick={() => setViewing(r)}>
                    View
                  </PillButton>
                  {canEdit && (
                    <button
                      type="button"
                      aria-label="Delete report"
                      onClick={() => removeReport(r.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-ink-soft hover:bg-paper hover:text-red-700"
                    >
                      <Trash2 size={15} />
                    </button>
                  )}
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {viewing && (
        <ReportView report={viewing} onClose={() => setViewing(null)} />
      )}
    </div>
  );
}

function ReportView({ report, onClose }: { report: SavedReport; onClose: () => void }) {
  return (
    <Modal open onClose={onClose} title="Homeschool report" wide>
      <div className="print-area">
        <div className="mb-5">
          <h2 className="font-display text-2xl font-semibold text-pine">
            Homeschool Summary Report
          </h2>
          <p className="text-sm text-ink-soft mt-1">
            {report.startISO} through {report.endISO} · generated {report.createdISO}
          </p>
        </div>

        <h3 className="font-display text-lg font-semibold text-pine mb-2">Attendance</h3>
        <table className="w-full text-sm mb-6 border-collapse">
          <tbody>
            <Row label="Whole days" value={String(report.wholeDays)} />
            <Row label="Half days (two count as one whole)" value={String(report.halfDays)} />
            <Row label="Days off" value={String(report.offDays)} />
            <Row label="Total credited school days" value={formatHalf(report.creditedDays)} bold />
          </tbody>
        </table>

        <h3 className="font-display text-lg font-semibold text-pine mb-2">
          Subjects & books covered
        </h3>
        {report.perStudent.map((s) => (
          <div key={s.studentName} className="mb-4">
            <p className="text-sm font-bold text-ink">
              {s.studentName} <span className="font-normal text-ink-soft">— {s.yearLabel}</span>
            </p>
            {s.subjects.map((sub) => (
              <p key={sub.subject} className="text-sm text-ink mt-1">
                <span className="font-bold">{sub.subject}:</span>{" "}
                <span className="text-ink-soft">{sub.books.join("; ")}</span>
              </p>
            ))}
          </div>
        ))}
      </div>

      <div className="mt-4 flex justify-end gap-2 no-print">
        <PillButton tone="ghost" onClick={onClose}>
          Close
        </PillButton>
        <PillButton tone="pine" onClick={() => window.print()}>
          <span className="inline-flex items-center gap-1.5"><Printer size={15} /> Print / Save PDF</span>
        </PillButton>
      </div>
    </Modal>
  );
}

function Row({ label, value, bold = false }: { label: string; value: string; bold?: boolean }) {
  return (
    <tr className="border-b border-line">
      <td className={`py-1.5 pr-3 ${bold ? "font-bold text-ink" : "text-ink-soft"}`}>{label}</td>
      <td className={`py-1.5 text-right ${bold ? "font-bold text-ink" : "text-ink"}`}>{value}</td>
    </tr>
  );
}
