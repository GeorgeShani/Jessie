<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// The ten badges. Click 1 lights sessions 1 to 5, click 2 lights 6 to 9, click 3 lights Shipped.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const badges = [
  { n: 1, name: "Runtime Explorer", what: "what Node is" },
  { n: 2, name: "Loop Reader", what: "async, the event loop" },
  { n: 3, name: "File Handler", what: "files and streams" },
  { n: 4, name: "Wire Protocol", what: "HTTP from scratch" },
  { n: 5, name: "Middleware Hand", what: "Express, in TypeScript" },
  { n: 6, name: "Contract Keeper", what: "REST, validation, errors" },
  { n: 7, name: "Query Writer", what: "PostgreSQL" },
  { n: 8, name: "Gatekeeper", what: "authentication, JWT" },
  { n: 9, name: "Safety Net", what: "testing with Vitest" },
  { n: 10, name: "Shipped", what: "you showed it" },
];

const lit = (n: number) => (n <= 5 ? c.value >= 1 : n <= 9 ? c.value >= 2 : c.value >= 3);
</script>

<template>
  <div class="jy">
    <div v-for="b in badges" :key="b.n" class="b j-panel" :class="{ on: lit(b.n), ship: b.n === 10 }">
      <span class="n">S{{ b.n }}</span>
      <b>{{ b.name }}</b>
      <small>{{ b.what }}</small>
    </div>
  </div>
</template>

<style scoped>
.jy { display: grid; grid-template-columns: repeat(5, 1fr); gap: calc(var(--u) * 12); margin-top: calc(var(--u) * 10); }
.b { display: grid; gap: calc(var(--u) * 4); padding: calc(var(--u) * 12) calc(var(--u) * 14); opacity: 0.28; transition: opacity 0.4s, transform 0.4s; }
.b.on { opacity: 1; }
.b.ship.on { border-color: var(--js); transform: scale(1.04); }
.n { font-family: var(--font-pixel); font-size: calc(var(--u) * 24); color: var(--js); }
.b b { font-size: calc(var(--u) * 24); line-height: 1.15; }
.b small { font-size: calc(var(--u) * 19); color: var(--cream-dim); }
</style>
