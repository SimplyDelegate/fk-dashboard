export type ActionState = { error: string | null };

export const initialActionState: ActionState = { error: null };

type DbError = { code?: string; message: string; hint?: string | null };

/** Maps Postgres/Supabase errors to messages the team can act on. */
export function describeDbError(error: DbError): string {
  if (error.hint === "focus_limit" || error.hint === "focus_owner_required") {
    return error.message;
  }
  if (error.code === "23503") {
    return "Dieser Eintrag wird noch verwendet (z. B. von Zahlungen) und kann nicht gelöscht werden.";
  }
  if (error.code === "23514") {
    return "Ein Wert ist ungültig. Bitte Eingaben prüfen.";
  }
  if (error.code === "42501") {
    return "Keine Berechtigung für diese Aktion.";
  }
  return "Speichern fehlgeschlagen. Bitte noch einmal versuchen.";
}
