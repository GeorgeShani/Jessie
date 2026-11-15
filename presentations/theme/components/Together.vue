<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: five 1-second tasks one after another (5 s). Click 2: the same five together (1 s).
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="tg">
    <section class="j-panel">
      <h3 class="j-kicker">for (...) await task()</h3>
      <div class="rows"><i v-for="n in 5" :key="n" class="bar seq" :class="{ on: c >= 1 }" :style="{ left: (n - 1) * 20 + '%', transitionDelay: (n - 1) * 0.35 + 's' }" /></div>
      <p v-if="c >= 1" class="res j-pop r">5 seconds</p>
    </section>
    <section class="j-panel">
      <h3 class="j-kicker">await Promise.all(tasks)</h3>
      <div class="rows"><i v-for="n in 5" :key="n" class="bar par" :class="{ on: c >= 2 }" /></div>
      <p v-if="c >= 2" class="res j-pop g">1 second</p>
    </section>
  </div>
  <p v-if="c >= 2" class="tag j-rise">Independent work should <span class="j-hl">start together</span>.</p>
</template>

<style scoped>
.tg { display: grid; gap: calc(var(--u) * 16); }
h3 { margin: 0 0 calc(var(--u) * 8); text-transform: none; }
.rows { position: relative; height: calc(var(--u) * 70); }
.bar { position: absolute; height: calc(var(--u) * 11); width: 0; transition: width 0.3s steps(4); }
.seq { background: var(--red); }
.par { background: var(--node-bright); left: 0; }
.seq:nth-child(1), .par:nth-child(1) { top: 0; }
.seq:nth-child(2), .par:nth-child(2) { top: calc(var(--u) * 14); }
.seq:nth-child(3), .par:nth-child(3) { top: calc(var(--u) * 28); }
.seq:nth-child(4), .par:nth-child(4) { top: calc(var(--u) * 42); }
.seq:nth-child(5), .par:nth-child(5) { top: calc(var(--u) * 56); }
.seq.on, .par.on { width: 20%; }
.res { margin: calc(var(--u) * 6) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
.g { color: var(--node-bright); }
.r { color: var(--red); }
.tag { margin: calc(var(--u) * 8) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
