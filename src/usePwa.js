import { useEffect, useState } from "react";

// Registers the service worker and exposes the two bits of PWA state the UI
// cares about: whether we're offline, and whether a new app version is waiting
// to be applied. Registration only runs in production builds, where the hashed
// assets the worker pre-caches actually exist.
export default function usePwa() {
  const [offline, setOffline] = useState(
    typeof navigator !== "undefined" && navigator.onLine === false
  );
  const [waitingRegistration, setWaitingRegistration] = useState(null);

  // Track connectivity for the offline indicator.
  useEffect(() => {
    const goOnline = () => setOffline(false);
    const goOffline = () => setOffline(true);
    window.addEventListener("online", goOnline);
    window.addEventListener("offline", goOffline);
    return () => {
      window.removeEventListener("online", goOnline);
      window.removeEventListener("offline", goOffline);
    };
  }, []);

  // Register the worker and watch for updates.
  useEffect(() => {
    if (!("serviceWorker" in navigator) || !import.meta.env.PROD) return undefined;

    let refreshing = false;
    const onControllerChange = () => {
      // The new worker took control — reload once so the page runs fresh code.
      if (refreshing) return;
      refreshing = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);

    const flagWaiting = (registration) => {
      // Only surface the prompt when a worker is already controlling the page;
      // otherwise this is the first install, not an update.
      if (registration.waiting && navigator.serviceWorker.controller) {
        setWaitingRegistration(registration);
      }
    };

    (async () => {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        flagWaiting(registration);
        registration.addEventListener("updatefound", () => {
          const installing = registration.installing;
          if (!installing) return;
          installing.addEventListener("statechange", () => {
            if (installing.state === "installed") flagWaiting(registration);
          });
        });
      } catch {
        // Registration failed (e.g. unsupported context); the app still works online.
      }
    })();

    return () =>
      navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
  }, []);

  // Apply the waiting update: ask it to skip waiting; controllerchange reloads.
  const applyUpdate = () => {
    if (waitingRegistration && waitingRegistration.waiting) {
      waitingRegistration.waiting.postMessage("SKIP_WAITING");
    }
    setWaitingRegistration(null);
  };

  return { offline, updateReady: Boolean(waitingRegistration), applyUpdate };
}
