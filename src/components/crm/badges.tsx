import { LEAD_STAGE_LABEL, NEXT_STEP_KIND_LABEL, type ActivityKind, type LeadStage, type NextStepKind } from "@/lib/crm";
import { CalendarIcon, LetterIcon, MailIcon, NoteIcon, PhoneIcon, ArrowIcon } from "@/components/icons";

/** One tint per stage, so 150 rows can be scanned by colour alone. */
const STAGE_TINT: Record<LeadStage, string> = {
  new: "bg-well text-ink-soft",
  contacted: "bg-accent-soft text-accent",
  meeting: "bg-violet-soft text-violet",
  proposal: "bg-warn-soft text-warn",
  won: "bg-ok-soft text-ok",
  lost: "bg-well text-muted",
};

const STAGE_DOT: Record<LeadStage, string> = {
  new: "bg-muted",
  contacted: "bg-accent",
  meeting: "bg-violet",
  proposal: "bg-warn",
  won: "bg-ok",
  lost: "bg-muted/60",
};

export function StageBadge({ stage }: { stage: LeadStage }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-xs font-medium whitespace-nowrap ${STAGE_TINT[stage]}`}>
      <span aria-hidden="true" className={`size-1.5 rounded-full ${STAGE_DOT[stage]}`} />
      {LEAD_STAGE_LABEL[stage]}
    </span>
  );
}

export function stageDotClass(stage: LeadStage): string {
  return STAGE_DOT[stage];
}

export function PriorityBadge({ priority }: { priority: string | null }) {
  if (!priority) return <span className="text-muted">–</span>;
  const tint =
    priority === "A"
      ? "bg-ink text-paper"
      : priority === "B"
        ? "bg-paper text-ink shadow-control"
        : "bg-well text-muted";
  return (
    <span
      title={`Priorität ${priority}`}
      className={`inline-grid size-5 place-items-center rounded-[5px] text-[0.6875rem] font-semibold ${tint}`}
    >
      {priority}
      <span className="sr-only"> Priorität</span>
    </span>
  );
}

export function OwnerAvatar({ name }: { name: string | null | undefined }) {
  if (!name) return <span className="text-muted">–</span>;
  return (
    <span
      title={name}
      className="inline-grid size-6 place-items-center rounded-full bg-gradient-to-b from-[#a1a1a6] to-[#7c7c80] text-[0.6875rem] font-semibold text-white"
    >
      {name.slice(0, 1).toUpperCase()}
      <span className="sr-only">{name}</span>
    </span>
  );
}

export function KindIcon({ kind, size = 14 }: { kind: NextStepKind | ActivityKind; size?: number }) {
  switch (kind) {
    case "call":
      return <PhoneIcon size={size} />;
    case "email":
      return <MailIcon size={size} />;
    case "letter":
      return <LetterIcon size={size} />;
    case "meeting":
      return <CalendarIcon size={size} />;
    case "stage_change":
      return <ArrowIcon size={size} />;
    default:
      return <NoteIcon size={size} />;
  }
}

export function NextStep({ kind, text }: { kind: NextStepKind | null; text: string | null }) {
  if (!kind && !text) return <span className="text-muted">–</span>;
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      {kind ? (
        <span className="shrink-0 text-accent" title={NEXT_STEP_KIND_LABEL[kind]}>
          <KindIcon kind={kind} size={13} />
          <span className="sr-only">{NEXT_STEP_KIND_LABEL[kind]}: </span>
        </span>
      ) : null}
      <span className="truncate">{text ?? (kind ? NEXT_STEP_KIND_LABEL[kind] : "")}</span>
    </span>
  );
}
