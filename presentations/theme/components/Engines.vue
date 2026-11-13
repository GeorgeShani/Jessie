<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// One row per click: an engine, and the runtimes built on it.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const rows = [
  { engine: "V8", runtimes: ["Chrome", "Node.js", "Deno"] },
  { engine: "SpiderMonkey", runtimes: ["Firefox"] },
  { engine: "JavaScriptCore", runtimes: ["Safari", "Bun"] },
];
</script>

<template>
  <div class="engines">
    <template v-for="(row, i) in rows" :key="row.engine">
      <div v-if="c > i" class="row" :class="{ now: c === i + 1 }">
        <div class="engine j-pop">{{ row.engine }}</div>
        <div class="arrow">▶▶▶</div>
        <div class="rts">
          <span
            v-for="(rt, k) in row.runtimes"
            :key="rt"
            class="rt j-pop"
            :class="{ node: rt === 'Node.js' }"
            :style="{ animationDelay: 0.15 + k * 0.12 + 's' }"
            >{{ rt }}</span
          >
        </div>
      </div>
    </template>
    <p v-if="c >= 3" class="quip j-rise">Newer isn't better just for being newer.</p>
  </div>
</template>

<style scoped>
.engines { display: grid; gap: calc(var(--u) * 36); }
.head { display: grid; grid-template-columns: calc(var(--u) * 330) calc(var(--u) * 120) 1fr; opacity: 0.8; }
.row { display: grid; grid-template-columns: calc(var(--u) * 310) calc(var(--u) * 100) 1fr; align-items: center; opacity: 0.55; transition: opacity 0.4s; }
.row.now { opacity: 1; }
.engine { font-family: var(--font-pixel); font-weight: 700; font-size: calc(var(--u) * 33); background: var(--panel-2); border: calc(var(--u) * 3) solid var(--line); padding: calc(var(--u) * 12) calc(var(--u) * 20); box-shadow: calc(var(--u) * 6) calc(var(--u) * 6) 0 var(--bg-deep); text-align: center; }
.arrow { text-align: center; color: var(--js); letter-spacing: -0.1em; font-size: calc(var(--u) * 25); animation: nudge 0.9s steps(3) infinite; }
@keyframes nudge { 50% { transform: translateX(calc(var(--u) * 8)); } }
.rts { display: flex; gap: calc(var(--u) * 16); flex-wrap: wrap; }
.rt { font-size: calc(var(--u) * 34); font-weight: 800; padding: calc(var(--u) * 8) calc(var(--u) * 20); background: var(--cream); color: var(--bg-deep); box-shadow: calc(var(--u) * 5) calc(var(--u) * 5) 0 var(--bg-deep); }
.rt.node { background: var(--node-bright); }
.quip { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 36); color: var(--cream-dim); max-width: calc(var(--u) * 800); }
</style>
