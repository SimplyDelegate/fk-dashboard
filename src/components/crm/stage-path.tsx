import { setLeadStage } from "@/app/actions/leads";
import { LEAD_STAGES, LEAD_STAGE_LABEL, type LeadStage } from "@/lib/crm";
import { stageDotClass } from "./badges";

/**
 * The pipeline as a segmented control. Each segment is a submit button, so
 * changing the stage is one click and works without JavaScript.
 */
export function StagePath({ id, stage }: { id: string; stage: LeadStage }) {
  const currentIndex = LEAD_STAGES.indexOf(stage);
  return (
    <form action={setLeadStage} aria-label="Stufe ändern" className="w-full overflow-x-auto">
      <input type="hidden" name="id" value={id} />
      <div role="group" className="inline-flex gap-0.5 rounded-full bg-well p-0.5">
        {LEAD_STAGES.map((s, index) => {
          const active = s === stage;
          const passed = stage !== "lost" && index < currentIndex && s !== "lost";
          return (
            <button
              key={s}
              type="submit"
              name="stage"
              value={s}
              aria-pressed={active}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-[0.8125rem] whitespace-nowrap transition-colors ${
                active ? "bg-paper font-medium text-ink shadow-control" : "text-ink-soft hover:text-ink"
              } ${s === "won" ? "ml-2" : ""}`}
            >
              <span
                aria-hidden="true"
                className={`size-1.5 rounded-full ${active || passed ? stageDotClass(s) : "bg-muted/40"}`}
              />
              {LEAD_STAGE_LABEL[s]}
            </button>
          );
        })}
      </div>
    </form>
  );
}
