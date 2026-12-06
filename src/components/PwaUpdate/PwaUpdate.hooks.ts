import { useState } from "react";
import { useRegisterSW } from "virtual:pwa-register/react";

export function usePwaUpdate() {
  // Workbox can notify twice for one update; Later defers for this whole visit.
  const [dismissed, setDismissed] = useState(false);
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onNeedReload() {
      // Only an explicit Reload action may restart an active quiz.
    },
  });

  function dismiss() {
    setDismissed(true);
  }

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

  return { shouldShowUpdate: needRefresh && !dismissed, dismiss, reload };
}
