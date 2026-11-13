<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Two pipes out of a program. Click 1: console.log goes down stdout. Click 2: console.error goes down stderr. Click 3: the exit code.
// Each line shows up in the terminal when its packet arrives.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="pipes">
    <div class="lanes">
      <div class="node j-panel">your<br />program</div>

      <div class="lane out">
        <span class="label">stdout</span>
        <div class="tube" />
        <i v-if="c >= 1" :key="'o' + c" class="pkt" :class="{ go: c === 1 }">"Hello, Nino!"</i>
      </div>
      <div class="lane err">
        <span class="label">stderr</span>
        <div class="tube" />
        <i v-if="c >= 2" :key="'e' + c" class="pkt" :class="{ go: c === 2 }">"no name given"</i>
      </div>

      <div class="j-term term-box">
        <div class="j-term-bar"><i /><i /><i /><span>terminal</span></div>
        <div class="j-term-body">
          <div v-if="c >= 1" class="tl g" :class="{ late: c === 1 }">Hello, Nino!</div>
          <div v-if="c >= 2" class="tl r" :class="{ late: c === 2 }">no name given</div>
          <span v-if="c < 1" class="j-caret" />
        </div>
      </div>
    </div>

    <div class="calls">
      <code :class="{ on: c === 1 }">console.log("Hello, Nino!")</code>
      <code :class="{ on: c === 2, red: true }">console.error("no name given")</code>
      <code v-if="c >= 3" class="on exit j-pop">process.exit(1) <span class="j-dim">→ echo $? prints</span> <b>1</b></code>
    </div>
    <p class="note">Same screen, two different pipes. Errors belong on <b>stderr</b>, so scripts and shells can tell them apart.</p>
  </div>
</template>

<style scoped>
.pipes { display: grid; gap: calc(var(--u) * 22); }
.lanes { display: grid; grid-template-columns: calc(var(--u) * 170) minmax(0, 1fr) calc(var(--u) * 290); column-gap: calc(var(--u) * 18); row-gap: calc(var(--u) * 26); align-items: center; }
.node { text-align: center; font-family: var(--font-pixel); font-size: calc(var(--u) * 32); padding: calc(var(--u) * 22) calc(var(--u) * 8); grid-row: 1 / span 2; }
.lane { position: relative; grid-column: 2; display: grid; align-items: center; height: calc(var(--u) * 70); }
.lane.out { grid-row: 1; }
.lane.err { grid-row: 2; }
.label { position: absolute; top: calc(var(--u) * -16); left: 0; font-family: var(--font-pixel); font-size: calc(var(--u) * 24); z-index: 2; }
.out .label { color: var(--node-bright); }
.err .label { color: var(--red); }

/* The dash pattern repeats every 28 units, so the animation moves it by exactly 28: the loop is seamless. */
.tube { height: calc(var(--u) * 22); background-image: repeating-linear-gradient(90deg, var(--c) 0 calc(var(--u) * 16), transparent calc(var(--u) * 16) calc(var(--u) * 28)); background-size: calc(var(--u) * 28) 100%; animation: tube-flow 1.1s linear infinite; opacity: 0.85; border-top: calc(var(--u) * 3) solid var(--c); border-bottom: calc(var(--u) * 3) solid var(--c); }
@keyframes tube-flow { from { background-position: 0 0; } to { background-position: calc(var(--u) * 28) 0; } }
.out .tube { --c: var(--node-bright); }
.err .tube { --c: var(--red); }

.pkt { position: absolute; left: calc(100% - var(--u) * 250); top: 50%; transform: translateY(-50%); font-style: normal; font-family: var(--font-code); font-size: calc(var(--u) * 25); font-weight: 700; padding: calc(var(--u) * 6) calc(var(--u) * 12); box-shadow: calc(var(--u) * 4) calc(var(--u) * 4) 0 var(--bg-deep); white-space: nowrap; }
.out .pkt { background: var(--node-bright); color: var(--bg-deep); }
.err .pkt { background: var(--red); color: var(--bg-deep); }
.pkt.go { animation: travel 1.6s cubic-bezier(0.45, 0, 0.55, 1) both; }
@keyframes travel { from { left: 0; } to { left: calc(100% - var(--u) * 250); } }

/* the terminal: a real box that prints each line when its packet gets there */
.term-box { grid-column: 3; grid-row: 1 / span 2; align-self: stretch; display: grid; grid-template-rows: auto 1fr; min-height: calc(var(--u) * 190); }
.term-box .j-term-body { font-size: calc(var(--u) * 29); line-height: 1.7; }
.tl.g { color: var(--node-bright); }
.tl.r { color: var(--red); }
.tl.late { animation: j-rise 0.4s ease-out 1.5s both; }

.calls { display: grid; gap: calc(var(--u) * 10); justify-items: start; }
.calls code { font-size: calc(var(--u) * 30); opacity: 0.5; transition: opacity 0.3s; }
.calls code.on { opacity: 1; }
.calls code.red { color: var(--red); }
.exit b { color: var(--red); font-size: calc(var(--u) * 34); }
.note { margin: 0; font-size: calc(var(--u) * 30); color: var(--cream-dim); max-width: calc(var(--u) * 860); }
.note b { color: var(--cream); }
</style>
