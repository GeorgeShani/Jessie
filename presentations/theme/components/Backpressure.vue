<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: a fast reader fills the writer's buffer. Click 2: write() says "full", the reader pauses. Click 3: drain, and it resumes.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const fill = computed(() => (c.value === 0 ? 8 : c.value === 3 ? 12 : 100));
const line = computed(
  () =>
    [
      "The reader is fast. The writer is slow.",
      "Data piles up in the buffer...",
      "write() returns false: the reader must pause.",
      "The buffer drains. A 'drain' event: the reader resumes.",
    ][c.value],
);
</script>

<template>
  <div class="bp">
    <div class="box j-panel" :class="{ paused: c === 2 }"><b>Reader</b><small>fast</small></div>
    <div class="arrow">▶</div>
    <div class="buf">
      <div class="lab j-kicker">writer's buffer · 16 KiB</div>
      <div class="track"><i class="bar" :class="{ full: fill >= 100 }" :style="{ width: fill + '%' }" /></div>
    </div>
    <div class="arrow">▶</div>
    <div class="box j-panel"><b>Writer</b><small>slow</small></div>
  </div>
  <p class="say" :class="{ bad: c === 1 || c === 2, good: c === 3 }">{{ line }}</p>
  <p v-if="c >= 3" class="tag j-rise"><code>pipeline</code> does all of this <span class="j-hl">for you</span>.</p>
</template>

<style scoped>
.bp { display: grid; grid-template-columns: calc(var(--u) * 150) calc(var(--u) * 40) 1fr calc(var(--u) * 40) calc(var(--u) * 150); align-items: center; gap: calc(var(--u) * 10); margin-top: calc(var(--u) * 20); }
.box { text-align: center; padding: calc(var(--u) * 16) calc(var(--u) * 10); transition: opacity 0.3s; }
.box.paused { opacity: 0.35; }
.box b { display: block; font-family: var(--font-pixel); font-size: calc(var(--u) * 30); }
.box small { font-size: calc(var(--u) * 21); color: var(--cream-dim); }
.arrow { color: var(--line); font-size: calc(var(--u) * 30); text-align: center; }
.lab { margin-bottom: calc(var(--u) * 6); text-transform: none; }
.track { height: calc(var(--u) * 50); background: var(--bg-deep); border: calc(var(--u) * 3) solid var(--line); }
.bar { display: block; height: 100%; background: var(--js); transition: width 0.8s steps(8); }
.bar.full { background: var(--red); }
.say { margin: calc(var(--u) * 26) 0 0; font-size: calc(var(--u) * 31); font-weight: 800; min-height: calc(var(--u) * 80); }
.bad { color: var(--red); }
.good { color: var(--node-bright); }
.tag { margin: calc(var(--u) * 10) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
