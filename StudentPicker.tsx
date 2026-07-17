import { useNavigate, useParams } from "react-router-dom";
import { useStore } from "@/store/AppStore";

export function StudentPicker({ compact = false }: { compact?: boolean }) {
  const { state } = useStore();
  const navigate = useNavigate();
  const { id: activeId } = useParams();

  return (
    <div className="flex gap-3 overflow-x-auto pb-1">
      {state.students.map((s) => {
        const active = s.id === activeId;
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => navigate(`/student/${s.id}`)}
            className="flex flex-col items-center gap-1.5 shrink-0 group"
          >
            <span
              className={`flex items-center justify-center rounded-full font-display font-semibold text-card transition-all ${
                compact ? "h-11 w-11 text-base" : "h-14 w-14 text-lg"
              } ${active ? "ring-4 ring-gold" : "group-hover:ring-4 group-hover:ring-moss-soft"}`}
              style={{ backgroundColor: s.color }}
            >
              {s.name.charAt(0)}
            </span>
            <span className="text-xs font-bold text-ink">{s.name}</span>
            {!compact && (
              <span className="text-[10px] text-ink-soft -mt-1">{s.yearLabel}</span>
            )}
          </button>
        );
      })}
    </div>
  );
}
