import { requireOptionalNativeModule } from "expo";
import { useEffect } from "react";
import { AppState, Platform } from "react-native";
import type { Accent } from "./accents";

const native = requireOptionalNativeModule<{ setAccent(accent: Accent): Promise<void> }>("MusclePalLauncherIcon");
// Android removes tasks launched through a disabled alias, even with DONT_KILL_APP.
// Switch after the app leaves the foreground so the user stays in onboarding or Profile.
const updateState = Platform.OS === "android" ? "background" : "active";
let pending = Promise.resolve();

export function useLauncherIcon(accent: Accent | undefined) {
  useEffect(() => {
    if (!native || !accent) return;
    let cancelled = false;
    const sync = () => {
      pending = pending.then(async () => {
        if (!cancelled && AppState.currentState === updateState) await native.setAccent(accent);
      }).catch((error) => {
        if (__DEV__) console.warn("[launcher icon]", error);
      });
    };
    sync();
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === updateState) sync();
    });
    return () => {
      cancelled = true;
      subscription.remove();
    };
  }, [accent]);
}
