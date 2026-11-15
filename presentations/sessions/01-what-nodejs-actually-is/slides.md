---
theme: ../../theme
title: "Session 1 · What Node.js Actually Is, and How a Project Is Put Together"
layout: jessie
mascot: none
clicks: 1
---

<Cover :n="1" title="What Node.js Actually Is, and How a Project Is Put Together" when="Tue 17 Nov · 20:00" pinned="JavaScript is a language. The runtime decides what it can touch." />

---
layout: jessie
mascot: "waving|coding|coding|thinking|happy"
say: "Hi! I am Jessie.|First: what is inside Node?|Then: what changes on a server.|Then: meet process.|Then: how a project is put together.|And your first npm project!"
clicks: 5
transition: jump
---

<div class="s-head"><div class="j-kicker">Today · up to 90 minutes</div><h1 class="j-title">What we'll do</h1></div>
<div class="s-agenda">
  <div v-click class="row"><div class="num">1</div><div class="txt">Engine vs runtime<small>what V8 is, and what Node adds</small></div></div>
  <div v-click class="row"><div class="num">2</div><div class="txt">What disappears, what appears<small>no window, but a filesystem</small></div></div>
  <div v-click class="row"><div class="num">3</div><div class="txt">Meet <code>process</code><small>argv, exit codes, stdout vs stderr</small></div></div>
  <div v-click class="row"><div class="num">4</div><div class="txt">How a project is put together<small>modules, <code>package.json</code>, <code>.env</code></small></div></div>
  <div v-click class="row"><div class="num">5</div><div class="txt">Homework: the <code>info</code> project<small>your first real npm project</small></div></div>
</div>

---
layout: jessie
mascot: "thinking|thinking|laughing"
say: "Hmm... is it?|Nope!|Told you so!"
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is JavaScript a <span class="j-hl">browser</span> feature?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">It never was. Node gives the same language a different set of powers.</div>
</div>

---
layout: jessie
mascot: "coding|thinking|thinking|happy|celebrating"
say: "Let us build it up.|V8 first.|Then libuv.|Then the Node APIs.|Your code runs through all of it."
clicks: 4
---

<div class="s-head"><div class="j-kicker">01 · Engine vs runtime</div><h1 class="j-title">What's inside Node?</h1></div>

<Stack />

---
layout: jessie
mascot: "thinking|happy|happy|startled"
say: "Engines first...|V8 runs Chrome, Node and Deno.|Firefox runs SpiderMonkey.|Bun uses JavaScriptCore!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">01 · Engine vs runtime</div><h1 class="j-title">Engines and runtimes</h1></div>

<Engines />

---
layout: jessie
mascot: "thinking|startled|happy"
say: "What does a server lose?|Goodbye, window!|...and gains a filesystem."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · The swap</div><h1 class="j-title">What changes on a server</h1></div>

<Swap />

---
layout: jessie
mascot: "thinking|happy|coding"
say: "Predict first!|A browser has a window, no process.|Node has a process, no window."
clicks: 2
transition: jump
---

<div class="s-head"><div class="j-kicker">02 · Try it</div><h1 class="j-title">Predict the output</h1></div>

<Predict />

---
layout: jessie
mascot: "coding|startled|thinking"
say: "Run it...|Whoa!|That is the lesson."
clicks: 2
---

<div class="s-head"><div class="j-kicker">02 · Try it</div><h1 class="j-title">Ask Node for a <span class="j-hl">document</span></h1></div>

<ErrorDemo />

---
layout: jessie
mascot: "coding|thinking|thinking|happy"
say: "node info.js Nino|argv[0] is the binary.|argv[1] is the script.|argv[2] is YOUR argument!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">03 · Meet process</div><h1 class="j-title">Arguments live in <span class="j-hl">argv</span></h1></div>

<ArgvStepper />

---
layout: jessie
mascot: "thinking|happy|startled|coding"
say: "Two pipes out of a program.|console.log goes to stdout.|console.error goes to stderr.|Exit code 1 means it failed."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">03 · Meet process</div><h1 class="j-title">Two pipes, one screen</h1></div>

<Pipes />

---
layout: jessie
mascot: "thinking|coding|thinking|happy"
say: "Two ways to split code into files.|import and export: the modern way.|require: the older way.|Pick one per project!"
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">Two module <span class="j-hl">styles</span></h1></div>

<Modules />

---
layout: jessie
mascot: "coding|thinking|thinking|happy|happy"
say: "Meet package.json.|type picks the module style.|scripts are named commands.|dependencies: needed to run.|Dev ones: only while building!"
clicks: 4
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">What's in <code class="hwcode">package.json</code></h1></div>

<PackageJson />

---
layout: jessie
mascot: "thinking|startled|happy|coding"
say: "What goes into Git?|node_modules is huge. Keep it out!|The lock file pins exact versions.|Secrets stay out too. .gitignore keeps it tidy."
clicks: 3
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">What goes into <span class="j-hl">Git</span></h1></div>

<ProjectFiles />

---
layout: jessie
mascot: "thinking|startled|happy|coding"
say: "Where do settings live?|Not in the code!|A .env file keeps them in one place.|And it never goes into Git."
clicks: 3
transition: jump
---

<div class="s-head"><div class="j-kicker">04 · A project</div><h1 class="j-title">Settings live in the <span class="j-hl">environment</span></h1></div>

<EnvFile />

---
layout: jessie
mascot: "thinking|startled|laughing"
say: "A package for three lines of code?|Nope!|Every dependency is a decision."
clicks: 2
---

<div class="s-question">
  <h1 class="j-title">Is a package for a <span class="j-hl">three-line</span> function a good trade?</h1>
  <div v-click class="answer j-glitch">Nope.</div>
  <div v-click class="why">Installed code runs with your permissions. Every dependency is a decision, not a convenience.</div>
</div>

---
layout: jessie
mascot: "coding|coding|coding|coding|coding|coding|happy"
say: "Your homework!|An npm project.|Version, platform, arch.|Greet a name, from greet.js.|No name? Exit 1.|Push it, no node_modules!|That is what done looks like."
clicks: 6
---

<div class="s-head"><div class="j-kicker">Homework</div><h1 class="j-title">the <code class="hwcode">info</code> project</h1></div>

<Homework />

---
layout: jessie
mascot: "thinking|laughing|laughing|laughing|laughing|laughing|celebrating"
say: "Think you know?|Myth one...|Myth two...|Myth three...|Myth four...|Myth five...|Six myths, busted!"
clicks: 6
transition: jump
---

<div class="s-head"><div class="j-kicker">Watch out</div><h1 class="j-title">Six myths, busted</h1></div>

<FlipCards />

---
layout: jessie
mascot: none
clicks: 1
---

<Finale>
  <div class="s-finale">
    <div>
      <div class="j-kicker">Checkpoint</div>
      <h1 class="j-title">You made it! <span class="j-hl">Session 1</span> ✓</h1>
      <ul>
        <li>Post your <code>info</code> repository in <b>#homework</b> as <code>S1</code></li>
        <li>Stuck? Tag me: <code>@Jessie</code></li>
        <li class="j-green">Next: Async, and where it actually runs</li>
      </ul>
    </div>
    <Mascot pose="celebrating" :size="440" />
  </div>
</Finale>
