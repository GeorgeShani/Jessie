import { Deck } from "spectacle";
import { Overlay, Stage } from "./components/Stage.jsx";
import { Agenda, ArgvStepper, Cover, Engines, ErrorDemo, Finale, FlipCards, Homework, Pipes, Predict, Question, Stack, Swap } from "./components/Pieces.jsx";

// Spectacle animates the slide itself with react-spring; this one steps in like the Slidev "pixel" transition.
const transition = {
  from: { opacity: 0, transform: "translateX(5%) scale(1.03)", filter: "blur(4px)" },
  enter: { opacity: 1, transform: "translateX(0%) scale(1)", filter: "blur(0px)" },
  leave: { opacity: 0, transform: "translateX(-5%) scale(0.97)", filter: "blur(4px)" },
};

const theme = {
  colors: { primary: "#fff3c4", secondary: "#f7df1e", tertiary: "#0a1a12", quaternary: "#a5d16f", quinary: "#689f63" },
  fonts: { header: '"Pixelify Sans", "Noto Sans Georgian", monospace', text: '"Nunito", "Noto Sans Georgian", system-ui, sans-serif', monospace: '"JetBrains Mono", monospace' },
  backdropStyle: { background: "#0a1a12" },
};

export default function App() {
  return (
    <Deck theme={theme} transition={transition} template={Overlay}>
      <Stage steps={1}>{(c) => <Cover c={c} />}</Stage>

      <Stage
        steps={4}
        head={{ kicker: "Today · 1 hour", title: "What we'll do" }}
        poses="waving|coding|coding|thinking|happy"
        says="Hi! I am Jessie.|First: what is inside Node?|Then: what changes on a server.|Then: meet process.|And your first program!"
      >
        {(c) => <Agenda c={c} />}
      </Stage>

      <Stage steps={2} poses="thinking|thinking|laughing" says="Hmm… is it?|Nope!|Told you so!">
        {(c) => <Question c={c} />}
      </Stage>

      <Stage
        steps={4}
        head={{ kicker: "01 · Engine vs runtime", title: "What's inside Node?" }}
        poses="coding|thinking|thinking|happy|celebrating"
        says="Let us build it up.|V8 first.|Then libuv.|Then the Node APIs.|Your code runs through all of it."
      >
        {(c) => <Stack c={c} />}
      </Stage>

      <Stage
        steps={3}
        head={{ kicker: "01 · Engine vs runtime", title: "Engines and runtimes" }}
        poses="thinking|happy|happy|startled"
        says="Engines first…|V8 runs Chrome, Node and Deno.|Firefox runs SpiderMonkey.|Bun uses JavaScriptCore!"
      >
        {(c) => <Engines c={c} />}
      </Stage>

      <Stage
        steps={2}
        head={{ kicker: "02 · The swap", title: "What changes on a server" }}
        poses="thinking|startled|happy"
        says="What does a server lose?|Goodbye, window!|…and gains a filesystem."
      >
        {(c) => <Swap c={c} />}
      </Stage>

      <Stage
        steps={2}
        head={{ kicker: "02 · Try it", title: "Predict the output" }}
        poses="thinking|happy|coding"
        says="Predict first!|A browser has a window, no process.|Node has a process, no window."
      >
        {(c) => <Predict c={c} />}
      </Stage>

      <Stage
        steps={2}
        head={{ kicker: "02 · Try it", title: <>Ask Node for a <span className="j-hl">document</span></> }}
        poses="coding|startled|thinking"
        says="Run it…|Whoa!|That is the lesson."
      >
        {(c) => <ErrorDemo c={c} />}
      </Stage>

      <Stage
        steps={3}
        head={{ kicker: "03 · Meet process", title: <>Arguments live in <span className="j-hl">argv</span></> }}
        poses="coding|thinking|thinking|happy"
        says="node info.js Nino|argv[0] is the binary.|argv[1] is the script.|argv[2] is YOUR argument!"
      >
        {(c) => <ArgvStepper c={c} />}
      </Stage>

      <Stage
        steps={3}
        head={{ kicker: "03 · Meet process", title: "Two pipes, one screen" }}
        poses="thinking|happy|startled|coding"
        says="Two pipes out of a program.|console.log goes to stdout.|console.error goes to stderr.|Exit code 1 means it failed."
      >
        {(c) => <Pipes c={c} />}
      </Stage>

      <Stage
        steps={5}
        head={{ kicker: "Homework", title: <code className="j-code">info.js</code> }}
        poses="coding|coding|coding|coding|coding|happy"
        says="Your homework!|Version, platform, arch.|Greet a name.|No name? Exit 1.|Push it!|That is what done looks like."
      >
        {(c) => <Homework c={c} />}
      </Stage>

      <Stage
        steps={4}
        head={{ kicker: "Watch out", title: "Four myths, busted" }}
        poses="thinking|laughing|laughing|laughing|celebrating"
        says="Think you know?|Myth one…|Myth two…|Myth three…|Four myths, busted!"
      >
        {(c) => <FlipCards c={c} />}
      </Stage>

      <Stage steps={1}>{(c) => <Finale c={c} />}</Stage>
    </Deck>
  );
}
