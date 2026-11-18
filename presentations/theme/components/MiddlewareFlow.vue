<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// A request travels through the middleware in the order it was registered.
// Click 1: the right order. Click 2: express.json() registered after the routes. Click 3: a middleware that forgets next().
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const rows = computed(() => {
  if (c.value >= 3)
    return { title: "logger forgets next()", boxes: ["logger", "express.json()", "route"], stop: 0, note: "The request stops at the logger. Nobody answers. The client waits until it gives up. tsc cannot see this." };
  if (c.value === 2)
    return { title: "express.json() registered AFTER the routes", boxes: ["logger", "route", "express.json()"], stop: -1, note: "The route runs first: req.body is undefined. express.json() never gets its turn for this request." };
  return { title: "registered in the right order", boxes: ["logger", "express.json()", "route"], stop: -1, note: "Each middleware does its job, then calls next(). The route answers last." };
});
</script>

<template>
  <div class="mf">
    <h3 class="j-kicker">{{ rows.title }}</h3>
    <div class="line">
      <div class="end j-panel">Client</div>
      <template v-for="(b, i) in rows.boxes" :key="b + i">
        <div class="arrow" :class="{ off: rows.stop >= 0 && i > rows.stop }">▶</div>
        <div class="box j-panel" :class="{ dead: rows.stop >= 0 && i > rows.stop, stop: i === rows.stop, bad: c === 2 && i === 1 }"><b>{{ b }}</b></div>
      </template>
      <div class="arrow" :class="{ off: rows.stop >= 0 }">▶</div>
      <div class="end j-panel" :class="{ dead: rows.stop >= 0 }">Response</div>
    </div>
    <p class="note" :class="{ r: c >= 2 }">{{ rows.note }}</p>
  </div>
</template>

<style scoped>
.mf h3 { margin: 0 0 calc(var(--u) * 12); text-transform: none; }
.line { display: flex; align-items: center; gap: calc(var(--u) * 6); }
.end, .box { padding: calc(var(--u) * 12) calc(var(--u) * 12); text-align: center; font-size: calc(var(--u) * 20); }
.box b { font-family: var(--font-code); font-size: calc(var(--u) * 19); }
.arrow { color: var(--node-bright); font-size: calc(var(--u) * 24); }
.arrow.off { color: var(--line); }
.dead { opacity: 0.3; }
.stop { border-color: var(--red); }
.bad { border-color: var(--red); }
.note { margin: calc(var(--u) * 18) 0 0; font-size: calc(var(--u) * 26); font-weight: 700; line-height: 1.35; min-height: calc(var(--u) * 100); }
.r { color: var(--red); }
</style>
