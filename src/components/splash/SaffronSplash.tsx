import { useEffect, useRef } from "react";
import { buildSaffronSplash, fitSaffronSplash, loadSplashFonts } from "./saffron-splash";
import "./saffron-splash.css";

/**
 * Full-screen loader for the KYC app. Fills its parent (give the parent a size).
 * Change `replayKey` to replay the fly-in.
 *
 * Правка проекта (2026-12-22), правило безопасности «без innerHTML»:
 * разметку строит buildSaffronSplash() только из своих констант и значений по умолчанию.
 * Снаружи компонент принимает только className (идёт через React, не в строку HTML),
 * replayKey (номер повтора) и wordmark (да/нет), поэтому внешний текст в innerHTML попасть не может.
 * Было: все параметры заставки передавались снаружи прямо в строку разметки.
 * wordmark={false} — только узор, без SAFFRON Capital: шапка главных экранов.
 */
export function SaffronSplash({
  className,
  replayKey,
  wordmark = true,
}: {
  className?: string
  replayKey?: number
  wordmark?: boolean
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let alive = true;
    let stop = () => {};
    root.innerHTML = "";
    loadSplashFonts().then(() => {
      if (!alive) return;
      root.innerHTML = buildSaffronSplash({ wordmark: wordmark === true });
      stop = fitSaffronSplash(root);
    });
    return () => { alive = false; stop(); };
  }, [replayKey, wordmark]);

  return <div ref={ref} className={`ss-root ${className ?? ""}`} />;
}

export default SaffronSplash;
