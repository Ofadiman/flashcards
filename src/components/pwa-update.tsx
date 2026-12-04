import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

export function PwaUpdate() {
  // Workbox can notify twice for one update; Later defers for this whole visit.
  const [dismissed, setDismissed] = useState(false);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedReload() {
      // Only the explicit Reload action below may restart an active quiz.
    },
  });

  async function reload() {
    const registration = await navigator.serviceWorker.getRegistration(
      import.meta.env.BASE_URL,
    );
    if (!registration?.waiting) {
      window.location.reload();
      return;
    }
    // Workbox's isUpdate flag stays false when the first update arrives during
    // the initial visit. The native event also covers that activation correctly.
    navigator.serviceWorker.addEventListener(
      "controllerchange",
      () => window.location.reload(),
      { once: true },
    );
    await updateServiceWorker(true);
  }

  if (!needRefresh || dismissed) return null;

  return (
    <aside
      role="status"
      aria-label="App update"
      className="fixed inset-x-3 bottom-3 z-20 rounded-2xl border border-zinc-200 bg-background p-5 text-sm text-foreground shadow-lg sm:inset-x-auto sm:right-3 sm:max-w-sm dark:border-zinc-800"
    >
      <p>A new version is ready. Reloading will restart any current quiz.</p>
      <div className="mt-4 flex gap-2">
        <button
          type="button"
          onClick={() => void reload()}
          className="rounded-full bg-foreground px-4 py-2 text-background hover:opacity-80"
        >
          Reload
        </button>
        <button
          type="button"
          onClick={() => setDismissed(true)}
          className="rounded-full border border-zinc-300 px-4 py-2 hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-900"
        >
          Later
        </button>
      </div>
    </aside>
  );
}
