<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Clicks 1-5 tick the spec; click 6 shows what "done" looks like.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const spec = [
  "An npm project: type module, a start script, a .gitignore",
  "Print Node version, platform, CPU arch",
  "Greet the name from the command line, using greet.js",
  "No name? stderr message, exit code 1",
  "Push it to your repo (no node_modules)",
];
</script>

<template>
  <div class="hw">
    <ul class="spec">
      <li v-for="(s, i) in spec" :key="i" :class="{ done: c > i }">
        <span class="box"><b v-if="c > i" class="j-pop">✓</b></span>
        <span>{{ s }}</span>
      </li>
    </ul>

    <div class="run">
      <div v-if="c >= 6" class="j-term j-pop">
        <div class="j-term-bar"><i /><i /><i /><span>acceptance</span></div>
        <pre class="j-term-body">
<span class="p">$</span> npm start -- Nino
<span class="g">Hello, Nino!
v26.13.0 · win32 · x64</span>
<span class="p">$</span> npm start
<span class="r">error: name required</span>
<span class="p">$</span> echo $?
<span class="y">1</span></pre>
      </div>
      <p v-else class="peek j-dim">What does "done" look like? →</p>
    </div>
  </div>
</template>

<style scoped>
.hw { display: grid; grid-template-columns: 1fr 0.95fr; gap: calc(var(--u) * 36); align-items: start; }
.spec { list-style: none; padding: 0; margin: 0; display: grid; gap: calc(var(--u) * 18); }
.spec li { display: flex; gap: calc(var(--u) * 18); align-items: flex-start; font-size: calc(var(--u) * 31); font-weight: 700; opacity: 0.6; transition: opacity 0.3s; }
.spec li.done { opacity: 1; }
.box { flex: none; width: calc(var(--u) * 38); height: calc(var(--u) * 38); border: calc(var(--u) * 3) solid var(--line); background: var(--bg-deep); display: grid; place-items: center; margin-top: calc(var(--u) * 2); }
.done .box { border-color: var(--js); background: var(--js); }
.box b { color: var(--bg-deep); font-family: var(--font-pixel); font-size: calc(var(--u) * 30); line-height: 1; }
.p { color: var(--node-bright); }
.g { color: var(--node-bright); }
.r { color: var(--red); }
.y { color: var(--js); }
.peek { font-size: calc(var(--u) * 31); animation: j-blink 1.4s steps(1) infinite; margin-top: calc(var(--u) * 60); }
</style>
