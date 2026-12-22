import { useEffect, useId, useRef } from "react";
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
  // Свой префикс id градиентов у каждой заставки. Все флоу живут на странице одновременно (App.tsx),
  // и с общим префиксом «ss» url(#…) у James и Emily брал градиент из скрытой заставки Layla — узор не рисовался.
  // Префикс строится здесь из useId, снаружи не приходит; лишние символы убраны (их отбросила бы проверка в buildSaffronSplash).
  const idPrefix = `ss${useId().replace(/[^A-Za-z0-9_-]/g, "")}`;

  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    let alive = true;
    let stop = () => {};
    root.innerHTML = "";
    loadSplashFonts().then(() => {
      if (!alive) return;
      root.innerHTML = buildSaffronSplash({ wordmark: wordmark === true, idPrefix });
      stop = fitSaffronSplash(root);
    });
    return () => { alive = false; stop(); };
  }, [replayKey, wordmark, idPrefix]);

  return <div ref={ref} className={`ss-root ${className ?? ""}`} />;
}

export default SaffronSplash;
