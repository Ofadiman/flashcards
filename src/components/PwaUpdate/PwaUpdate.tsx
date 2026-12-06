import { usePwaUpdate } from "./PwaUpdate.hooks";
import {
  LATER_LABEL,
  RELOAD_LABEL,
  UPDATE_LABEL,
  UPDATE_MESSAGE,
} from "./PwaUpdate.i18n";

export function PwaUpdate() {
  const { shouldShowUpdate, dismiss, reload } = usePwaUpdate();

  if (!shouldShowUpdate) return null;

  return (
    <aside
      role="status"
      aria-label={UPDATE_LABEL}
      className="fixed inset-x-3 bottom-3 z-20 rounded-2xl border border-zinc-200 bg-background p-5 text-sm text-foreground shadow-lg sm:inset-x-auto sm:right-3 sm:max-w-sm dark:border-zinc-800"
    >
      <p>{UPDATE_MESSAGE}</p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => void reload()}
          className="rounded-full bg-foreground px-4 py-2 text-background hover:opacity-80"
        >
          {RELOAD_LABEL}
        </button>
        <button
          type="button"
          onClick={dismiss}
          className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          {LATER_LABEL}
        </button>
      </div>
    </aside>
  );
}
