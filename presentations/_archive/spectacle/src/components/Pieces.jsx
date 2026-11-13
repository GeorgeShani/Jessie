import { useEffect, useRef, useState } from "react";
import { burstConfetti } from "../../../shared/fx.js";

/** Types its text out on mount; the untyped rest stays in the layout (invisible) so lines never re-wrap. */
export function Typewriter({ text, speed = 40, delay = 300 }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let timer;
    const start = setTimeout(() => {
      timer = setInterval(() => setN((v) => (v >= text.length ? v : v + 1)), speed);
    }, delay);
    return () => {
      clearTimeout(start);
      clearInterval(timer);
    };
  }, [text, speed, delay]);
  return (
    <span>
      {text.slice(0, n)}
      {n < text.length && <span className="j-caret" />}
      <span style={{ visibility: "hidden" }}>{text.slice(n)}</span>
    </span>
  );
}

export function Cover({ c }) {
  return (
    <div className="s-cover">
      <div>
        <div className="j-kicker">Node.js · JavaScript on the server</div>
        <h1 className="j-title big j-rise">Session 1</h1>
        <h2 className="j-title sub j-hl">
          <Typewriter text="What Node.js Actually Is" delay={900} speed={48} />
        </h2>
        <div className="meta">
          <img className="seal" src="/assets/mascot/tsu-seal.png" alt="TSU" />
          <span className="j-chip">Tue 17 Nov · 20:00</span>
          <span className="j-chip chip-alt">CS534 · optional workshop</span>
        </div>
        <p className="pinned" style={{ opacity: c >= 1 ? 1 : 0, transform: c >= 1 ? "none" : "translateY(26px) scale(.96)" }}>
          JavaScript is a language. The runtime decides what it can touch.
        </p>
      </div>
      <div className="hero">
        <img className="j-mascot j-bob" src="/assets/mascot/jessie-js.png" alt="" />
      </div>
    </div>
  );
}

export function Agenda({ c }) {
  const rows = [
    ["1", "Engine vs runtime", "what V8 is, and what Node adds"],
    ["2", "What disappears, what appears", "no window, but a filesystem"],
    ["3", "Meet process", "argv, exit codes, stdout vs stderr"],
    ["4", "Homework: info.js", "your first real Node program"],
  ];
  return (
    <div className="s-agenda">
      {rows.map(([n, t, s], i) => (
        <div key={n} className={"row reveal" + (c > i ? "" : " hidden")}>
          <div className="num">{n}</div>
          <div className="txt">
            {t}
            <small>{s}</small>
          </div>
        </div>
      ))}
    </div>
  );
}

export function Question({ c }) {
  return (
    <div className="s-question">
      <h1 className="j-title">
        Is JavaScript a <span className="j-hl">browser</span> feature?
      </h1>
      <div className={"answer j-glitch reveal" + (c >= 1 ? "" : " hidden")}>Nope.</div>
      <div className={"why reveal" + (c >= 2 ? "" : " hidden")}>It never was. Node gives the same language a different set of powers.</div>
    </div>
  );
}

export function Stack({ c }) {
  return (
    <div className="stack">
      <div className="col">
        {c >= 4 && <i className="packet" title="your code, running down through the layers" />}
        <div className="slot">{c >= 4 && <div className="layer code j-rise"><code>console.log("hi")</code></div>}</div>
        <div className="slot">{c >= 3 && <div className="layer apis j-pop"><b>Node APIs</b><span>fs · http · process · path</span></div>}</div>
        <div className="slot">{c >= 2 && <div className="layer uv j-pop"><b>libuv</b><span>event loop · thread pool · sockets</span></div>}</div>
        <div className="slot">{c >= 1 && <div className="layer v8 j-pop"><b>V8 engine</b><span>parses &amp; runs JavaScript</span></div>}</div>
      </div>
      <div className="brace">
        {c >= 3 && (
          <>
            <span className="j-chip j-pop">RUNTIME</span>
            <span className="j-pop">= Node.js: an engine plus the outside world</span>
          </>
        )}
      </div>
    </div>
  );
}

export function Engines({ c }) {
  const rows = [
    ["V8", ["Chrome", "Node.js", "Deno"]],
    ["SpiderMonkey", ["Firefox"]],
    ["JavaScriptCore", ["Safari", "Bun"]],
  ];
  return (
    <div className="engines">
      {rows.map(([engine, runtimes], i) =>
        c > i ? (
          <div key={engine} className={"row" + (c === i + 1 ? " now" : "")}>
            <div className="engine j-pop">{engine}</div>
            <div className="arrow">▶▶▶</div>
            <div className="rts">
              {runtimes.map((rt, k) => (
                <span key={rt} className={"rt j-pop" + (rt === "Node.js" ? " node" : "")} style={{ animationDelay: 0.15 + k * 0.12 + "s" }}>
                  {rt}
                </span>
              ))}
            </div>
          </div>
        ) : null,
      )}
      {c >= 3 && <p className="quip j-rise">Newer isn't better just for being newer.</p>}
    </div>
  );
}

export function Swap({ c }) {
  const gone = ["document", "window", "the DOM", "alert()", "localStorage"];
  const gained = ["a filesystem", "process", "a socket to listen on"];
  return (
    <div className="swap-wrap">
      <div className="swap">
        <section className="panel j-panel">
          <h3 className="j-kicker">In the browser</h3>
          <ul>
            {gone.map((g, i) => (
              <li key={g} className={c >= 1 ? "away" : ""} style={{ animationDelay: i * 0.09 + "s" }}>
                <code>{g}</code>
              </li>
            ))}
          </ul>
        </section>
        <div className={"mid" + (c >= 1 ? " on" : "")}>▶</div>
        <section className={"panel j-panel server" + (c >= 2 ? " lit" : "")}>
          <h3 className="j-kicker">On a server</h3>
          <ul>
            {gained.map((g, i) => (
              <li key={g}>{c >= 2 && <code className="j-pop" style={{ animationDelay: i * 0.16 + "s" }}>{g}</code>}</li>
            ))}
          </ul>
        </section>
      </div>
      {c >= 2 && (
        <p className="swap tag j-rise" style={{ display: "block" }}>
          Same language. Different powers. <span className="j-hl">In the browser you're a guest in a sandbox; on the server you own the machine.</span>
        </p>
      )}
    </div>
  );
}

function realBrowserResult() {
  // evaluated in a fresh blank iframe, so `typeof process` is honest
  const frame = document.createElement("iframe");
  frame.style.display = "none";
  document.body.appendChild(frame);
  try {
    return frame.contentWindow.eval("[typeof window, typeof document, typeof process].join(' ')");
  } finally {
    frame.remove();
  }
}

export function Predict({ c }) {
  const [env, setEnv] = useState("browser");
  const [ran, setRan] = useState(false);
  const [runs, setRuns] = useState(0);
  const [browserOut] = useState(realBrowserResult);

  useEffect(() => {
    setRan(c >= 1);
    setEnv(c >= 2 ? "node" : "browser");
    if (c >= 1) setRuns((r) => r + 1);
  }, [c]);

  const pick = (e) => {
    setEnv(e);
    setRan(true);
    setRuns((r) => r + 1);
  };
  const output = env === "browser" ? browserOut : "undefined undefined object";

  return (
    <div className="predict">
      <div className="j-term">
        <div className="j-term-bar"><i /><i /><i /><span>three-lines.js</span></div>
        <pre className="j-term-body code">
          {"console.log("}<span className="a">typeof window</span>{");\nconsole.log("}<span className="a">typeof document</span>{");\nconsole.log("}<span className="a">typeof process</span>{");"}
        </pre>
      </div>
      <div className="right">
        <div className="tabs">
          <button className={"j-btn" + (env === "browser" ? " on" : "")} onClick={() => pick("browser")}>Browser</button>
          <button className={"j-btn" + (env === "node" ? " on" : "")} onClick={() => pick("node")}>Node</button>
        </div>
        <div className="j-term">
          <div className="j-term-bar"><i /><i /><i /><span>{env === "browser" ? "this browser, live" : "node, recorded"}</span></div>
          {!ran ? (
            <div className="j-term-body wait"><span className="j-caret">predict first</span></div>
          ) : (
            <div key={runs + env} className="j-term-body out">
              {output.split(" ").map((word, i) => (
                <div key={i} className="line j-rise" style={{ animationDelay: i * 0.22 + "s" }}>
                  <span className="prompt">&gt;</span> <span className={word === "object" ? "obj" : "und"}>{word}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function ErrorDemo({ c }) {
  return (
    <div className="s-error">
      <div key={c >= 1 ? "hit" : "calm"} className={"j-term" + (c === 1 ? " j-shake" : "")}>
        <div className="j-term-bar"><i /><i /><i /><span>page.js</span></div>
        <pre className="j-term-body">
          <span className="prompt">$</span> node page.js{"\n"}
          {c >= 1 ? (
            <span className="err j-rise">{"/home/nino/page.js:1\nconsole.log(document)\n            ^\n\nReferenceError: document is not defined"}</span>
          ) : (
            <span className="j-caret" />
          )}
        </pre>
      </div>
      {c >= 2 && <p className="lesson j-pop j-glitch">This error is the whole lesson.</p>}
      {c >= 2 && (
        <p className="sub j-rise">
          There's no page. No <code>window</code>, no <code>document</code>. Nothing to draw on.
        </p>
      )}
    </div>
  );
}

export function ArgvStepper({ c }) {
  const tokens = ["node", "info.js", "Nino"];
  const slots = [
    ["'/usr/bin/node'", "the Node binary"],
    ["'/home/nino/info.js'", "your script"],
    ["'Nino'", "your arguments start here"],
  ];
  return (
    <div className="argv">
      <div className="j-term">
        <div className="j-term-bar"><i /><i /><i /><span>terminal</span></div>
        <div className="j-term-body cmd">
          <span className="prompt">$</span>
          {tokens.map((t, i) => (
            <span key={t} className={"tok" + (c === i + 1 ? " now" : c > i + 1 ? " seen" : "")}>{t}</span>
          ))}
        </div>
      </div>
      <div className={"arrow-down" + (c >= 1 ? " on" : "")}>▼ process.argv</div>
      <div className="array j-panel">
        <div className="bracket">[</div>
        {slots.map(([value, why], i) => (
          <div key={i} className="slot">
            {c > i ? (
              <>
                <span className="idx">{i}</span>
                <code className="val j-pop">{value}</code>
                <span className="why j-rise">← {why}</span>
              </>
            ) : (
              <>
                <span className="idx dim">{i}</span>
                <span className="empty">…</span>
              </>
            )}
          </div>
        ))}
        <div className="bracket">]</div>
      </div>
    </div>
  );
}

export function Pipes({ c }) {
  return (
    <div className="pipes">
      <div className="lanes">
        <div className="node j-panel">your<br />program</div>
        <div className="lane out">
          <span className="label">stdout</span>
          <div className="tube" />
          {c >= 1 && <i key={"o" + c} className={"pkt" + (c === 1 ? " go" : "")}>"Hello, Nino!"</i>}
        </div>
        <div className="lane err">
          <span className="label">stderr</span>
          <div className="tube" />
          {c >= 2 && <i key={"e" + c} className={"pkt" + (c === 2 ? " go" : "")}>"no name given"</i>}
        </div>
        <div className="node j-panel term">terminal</div>
      </div>
      <div className="calls">
        <code className={c === 1 ? "on" : ""}>console.log("Hello, Nino!")</code>
        <code className={"red" + (c === 2 ? " on" : "")}>console.error("no name given")</code>
        {c >= 3 && (
          <code className="on exit j-pop">
            process.exit(1) <span className="j-dim">→ echo $? prints</span> <b>1</b>
          </code>
        )}
      </div>
      <p className="note">
        Same screen, two different pipes. Errors belong on <b>stderr</b>, so scripts and shells can tell them apart.
      </p>
    </div>
  );
}

export function Homework({ c }) {
  const spec = ["Print Node version, platform, CPU arch", "Greet the name given as an argument", "No name? stderr message, exit code 1", "Push it to your repo"];
  return (
    <div className="hw">
      <ul className="spec">
        {spec.map((s, i) => (
          <li key={i} className={c > i ? "done" : ""}>
            <span className="box">{c > i && <b className="j-pop">✓</b>}</span>
            <span>{s}</span>
          </li>
        ))}
      </ul>
      <div className="run">
        {c >= 5 ? (
          <div className="j-term j-pop">
            <div className="j-term-bar"><i /><i /><i /><span>acceptance</span></div>
            <pre className="j-term-body">
              <span className="p">$</span> node info.js Nino{"\n"}
              <span className="g">{"Hello, Nino!\nv26.13.0 · win32 · x64"}</span>{"\n"}
              <span className="p">$</span> node info.js{"\n"}
              <span className="r">error: name required</span>{"\n"}
              <span className="p">$</span> echo $?{"\n"}
              <span className="y">1</span>
            </pre>
          </div>
        ) : (
          <p className="peek">What does "done" look like? →</p>
        )}
      </div>
    </div>
  );
}

export function FlipCards({ c }) {
  const cards = [
    ["“V8 is Node.”", "Different things. Node contains V8, plus libuv and the APIs."],
    ["“process.argv[0] is my first argument.”", "[0] is the node binary, [1] your script. Yours start at [2]."],
    ["“console.log is fine for errors.”", "Use console.error: stdout and stderr are different pipes."],
    ["“I'll just check document.title.”", "There's no page. No window, no document."],
  ];
  const [manual, setManual] = useState({});
  useEffect(() => setManual({}), [c]);
  return (
    <div className="cards">
      {cards.map(([myth, truth], i) => {
        const flipped = manual[i] ?? c > i;
        return (
          <button key={i} className={"card" + (flipped ? " flipped" : "")} onClick={() => setManual((m) => ({ ...m, [i]: !flipped }))}>
            <span className="face front j-panel"><small className="j-kicker">myth</small><span className="t">{myth}</span></span>
            <span className="face back j-panel"><small className="j-kicker green">truth</small><span className="t">{truth}</span></span>
          </button>
        );
      })}
    </div>
  );
}

export function Finale({ c }) {
  const canvas = useRef(null);
  const burst = (x, y) => {
    const el = canvas.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const k = el.clientWidth / (r.width || 1);
    burstConfetti(el, { x: x === undefined ? undefined : (x - r.left) * k, y: y === undefined ? undefined : (y - r.top) * k });
  };
  useEffect(() => {
    const t = setTimeout(() => burst(), 450);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (c > 0) burst();
  }, [c]);

  return (
    <div className="s-finale" onClick={(e) => burst(e.clientX, e.clientY)}>
      <canvas ref={canvas} className="confetti" />
      <div>
        <div className="j-kicker">Checkpoint</div>
        <h1 className="j-title">
          You made it! <span className="j-hl">Session 1</span> ✓
        </h1>
        <ul>
          <li>Post <code>info.js</code> in <b>#homework</b> as <code>S1</code></li>
          <li>Stuck? Tag me: <code>@Jessie</code></li>
          <li className="j-green">Next: Async, and where it actually runs</li>
        </ul>
      </div>
      <img className="j-mascot j-bob" src="/assets/mascot/jessie-celebrating.png" alt="" />
    </div>
  );
}
