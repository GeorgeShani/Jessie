<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useNav } from "@slidev/client";
import { mascotUrl } from "./lib/assets";

const { currentPage, total, currentTransition } = useNav();

// ── a pixel track along the bottom, with Jessie running along it as the session moves forward ──
const pct = computed(() => (total.value > 1 ? ((currentPage.value - 1) / (total.value - 1)) * 100 : 0));

// ── pixel dissolve: on a "pixel" slide change, an opaque mosaic covers the new slide, then dissolves block by block ──
// The slide itself never moves. "jump" changes skip the mosaic: there the new slide springs up on its own.
const COLS = 16;
const ROWS = 9;
const cells = Array.from({ length: COLS * ROWS }, () => ({ delay: Math.random() * 0.26, tone: Math.floor(Math.random() * 4) }));
const wipe = ref(0); // bumping the key replays the animation
const show = ref(false);
watch(currentPage, () => {
  show.value = currentTransition.value?.name !== "jump";
  wipe.value++;
});
</script>

<template>
  <div v-if="show" :key="wipe" class="dissolve" aria-hidden="true">
    <i v-for="(c, i) in cells" :key="i" :class="'t' + c.tone" :style="{ animationDelay: c.delay + 's' }" />
  </div>

  <div class="track j-root">
    <div class="rail">
      <div class="done" :style="{ width: pct + '%' }" />
      <img class="runner" :style="{ left: pct + '%' }" :src="mascotUrl('waving')" alt="" />
    </div>
    <div class="count j-pixel">{{ currentPage }} / {{ total }}</div>
  </div>
</template>

<style scoped>
.track { position: absolute; left: calc(var(--u) * 60); right: calc(var(--u) * 60); bottom: calc(var(--u) * 20); display: flex; align-items: center; gap: calc(var(--u) * 20); z-index: 20; pointer-events: none; }
.rail { position: relative; flex: 1; height: calc(var(--u) * 10); background: rgba(47, 107, 71, 0.45); }
.done { height: 100%; background: var(--js); transition: width 0.6s steps(8); box-shadow: 0 0 calc(var(--u) * 12) rgba(247, 223, 30, 0.5); }
.runner { position: absolute; bottom: calc(var(--u) * 6); width: calc(var(--u) * 52); transform: translateX(-50%); transition: left 0.6s steps(8); filter: drop-shadow(0 0 calc(var(--u) * 6) rgba(165, 209, 111, 0.5)); animation: hop 0.5s steps(2, jump-none) infinite; }
@keyframes hop { 0%, 100% { margin-bottom: 0; } 50% { margin-bottom: calc(var(--u) * 6); } }
.count { font-family: var(--font-pixel); font-size: calc(var(--u) * 25); color: var(--cream-dim); }

.dissolve { position: absolute; inset: 0; display: grid; grid-template-columns: repeat(16, 1fr); grid-template-rows: repeat(9, 1fr); z-index: 60; pointer-events: none; }
.dissolve i { animation: blk 0.26s steps(3) both; }
.t0 { background: #0a1a12; }
.t1 { background: #1f3f35; }
.t2 { background: #2f6b47; }
.t3 { background: #f7df1e; }
@keyframes blk { from { opacity: 1; } to { opacity: 0; } }
</style>
