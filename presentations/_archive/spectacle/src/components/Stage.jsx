import { useEffect, useMemo, useRef, useState } from "react";
import { Slide, useSteps } from "spectacle";
import { startPixelField } from "../../../shared/fx.js";

const FILE = { happy: "waving" }; // there is no separate "happy" cut-out: it's her smiling wave

export function Mascot({ pose, size = 150, still = false }) {
  // the outer span hops when the pose changes (the key remounts it); the inner image bobs forever
  return (
    <span key={pose} className="j-hop" style={{ display: "inline-block" }}>
      <img
        className={"j-mascot" + (still ? "" : " j-bob")}
        src={`/assets/mascot/jessie-${FILE[pose] ?? pose}.png`}
        style={{ width: size }}
        alt=""
        draggable={false}
      />
    </span>
  );
}

/** Dark forest, a faint grid and slowly drifting pixels. One per slide (Spectacle mounts slides separately). */
function Backdrop() {
  const canvas = useRef(null);
  useEffect(() => (canvas.current ? startPixelField(canvas.current, { count: 54 }) : undefined), []);
  return (
    <>
      <div className="bg j-backdrop" />
      <div className="bg j-grid" />
      <canvas ref={canvas} className="bg" />
      <div className="bg vignette" />
    </>
  );
}

const at = (list, i) => list[Math.min(i, list.length - 1)] ?? "";
const split = (v) => (v ?? "").split("|").map((s) => s.trim());

/**
 * One slide. `steps` is how many clicks it has; `children` is a function of the current click.
 * Jessie lives in her own column and reacts to every click:
 *   poses="thinking|startled|happy"   her pose after 0, 1, 2… clicks (the last one sticks)
 *   says="Hmm…|Whoa!|Got it."         what she says
 * With no poses (or "none") the slide gets the whole width.
 */
export function Stage(props) {
  // useSteps must run INSIDE the <Slide>, so the slide wraps an inner component that owns the steps.
  return (
    <Slide backgroundColor="transparent" padding="0">
      <StageInner {...props} />
    </Slide>
  );
}

function StageInner({ steps = 0, poses = "none", says = "", head, children }) {
  // `steps` is the number of clicks; Spectacle counts STATES (the arrival state plus one per click).
  const { step, placeholder } = useSteps(steps + 1);
  const pose = at(split(poses), step);
  const line = at(split(says), step);
  const solo = !pose || pose === "none";
  return (
    <>
      <div className="stage j-root">
        <Backdrop />
        <div className={"stage-body" + (solo ? "" : " with-jessie")}>
          <div className="content">
            {head && (
              <div className="s-head">
                <div className="j-kicker">{head.kicker}</div>
                <h1 className="j-title">{head.title}</h1>
              </div>
            )}
            {children(step)}
          </div>
          {!solo && (
            <aside className="jcol">
              {line && (
                <div key={line} className="bubble j-pop">
                  {line}
                </div>
              )}
              <Mascot pose={pose} size={230} />
            </aside>
          )}
        </div>
      </div>
      {placeholder}
    </>
  );
}

/** Persistent layer over every slide: Jessie running along a progress rail, and the pixel dissolve between slides. */
export function Overlay({ slideNumber, numberOfSlides }) {
  const pct = numberOfSlides > 1 ? ((slideNumber - 1) / (numberOfSlides - 1)) * 100 : 0;
  const cells = useMemo(
    () => Array.from({ length: 144 }, () => ({ delay: Math.random() * 0.32, tone: Math.floor(Math.random() * 4) })),
    [],
  );
  const [wipe, setWipe] = useState(0);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setWipe((w) => w + 1);
  }, [slideNumber]);

  return (
    <>
      {wipe > 0 && (
        <div key={wipe} className="dissolve" aria-hidden="true">
          {cells.map((c, i) => (
            <i key={i} className={"t" + c.tone} style={{ animationDelay: c.delay + "s" }} />
          ))}
        </div>
      )}
      <div className="rail-wrap">
        <div className="rail">
          <div className="done" style={{ width: pct + "%" }} />
          <img className="runner" style={{ left: pct + "%" }} src="/assets/mascot/jessie-waving.png" alt="" />
        </div>
        <div className="rail-count">
          {slideNumber} / {numberOfSlides}
        </div>
      </div>
    </>
  );
}
