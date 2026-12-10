// app/_landing/LandingFallback.tsx
import s from "./landing.module.css";

/** Used while loading the shell fails or there is no showcase data. */
export function LandingFallback() {
  return (
    <div className={s.root}>
      <div className={s.hero}>
        <div className={`${s.hud} ${s.tl}`}><div className={s.brand}>PULSE</div></div>
      </div>
    </div>
  );
}
