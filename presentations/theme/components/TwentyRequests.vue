<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Twenty POST requests at the same moment. Click 1: the JSON file keeps one. Click 2: PostgreSQL keeps all twenty.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const stored = computed(() => (c.value >= 2 ? 20 : c.value === 1 ? 1 : 0));
</script>

<template>
  <div class="tr">
    <section class="j-panel">
      <h3 class="j-kicker">JSON file repository</h3>
      <div class="grid"><i v-for="n in 20" :key="n" :class="{ ok: c >= 1 && n === 1, lost: c >= 1 && n > 1 }" /></div>
      <p v-if="c >= 1" class="res r j-pop">1 of 20 stored</p>
    </section>
    <section class="j-panel">
      <h3 class="j-kicker">PostgreSQL repository</h3>
      <div class="grid"><i v-for="n in 20" :key="n" :class="{ ok: c >= 2 }" /></div>
      <p v-if="c >= 2" class="res g j-pop">20 of 20 stored</p>
    </section>
  </div>
  <p v-if="c >= 1" class="note">All twenty requests answered <b>201</b>. Same routes, same <code>twenty.ts</code>. Only the repository changed.</p>
</template>

<style scoped>
.tr { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--u) * 16); margin-top: calc(var(--u) * 8); }
h3 { margin: 0 0 calc(var(--u) * 10); text-transform: none; }
.grid { display: grid; grid-template-columns: repeat(10, 1fr); gap: calc(var(--u) * 6); }
.grid i { display: block; height: calc(var(--u) * 34); background: var(--bg-deep); border: calc(var(--u) * 2) solid var(--line); transition: background 0.3s; }
.grid i.ok { background: var(--node-bright); border-color: var(--node-bright); }
.grid i.lost { background: var(--red); border-color: var(--red); opacity: 0.5; }
.res { margin: calc(var(--u) * 10) 0 0; font-family: var(--font-pixel); font-size: calc(var(--u) * 32); font-weight: 700; }
.g { color: var(--node-bright); }
.r { color: var(--red); }
.note { margin-top: calc(var(--u) * 14); font-size: calc(var(--u) * 23); color: var(--cream-dim); }
</style>
