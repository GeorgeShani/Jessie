<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// try-store.js checks three cases against a temporary file. Click 1, 2, 3: one case each.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const cases = [
  { name: "round trip", out: "[ { id: 1, title: 'Dune' } ]" },
  { name: "missing file", out: "[]" },
  { name: "broken JSON", out: "books.json does not contain valid JSON" },
];
</script>

<template>
  <div class="sc">
    <section class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>store.js</span></div>
      <pre class="j-term-body"><span class="k">export function</span> createStore(<span class="h">filePath</span>) {
  <span class="k">return</span> {
    <span class="k">async</span> readAll() {...},
    <span class="k">async</span> writeAll(items) {...},
  };
}</pre>
    </section>
    <section class="j-panel">
      <h3 class="j-kicker">try-store.js · a temporary file</h3>
      <ul>
        <li v-for="(k, i) in cases" :key="k.name" :class="{ done: c > i }">
          <span class="box"><b v-if="c > i" class="j-pop">✓</b></span>
          <span class="name">{{ k.name }}</span>
          <code v-if="c > i" class="out j-pop">{{ k.out }}</code>
        </li>
      </ul>
    </section>
  </div>
  <p v-if="c >= 3" class="tag j-rise">The path is an <span class="j-hl">argument</span>, so a check never touches your real data.</p>
</template>

<style scoped>
.sc { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: calc(var(--u) * 20); align-items: start; margin-top: calc(var(--u) * 4); }
.j-term-body { margin: 0; font-size: calc(var(--u) * 18); line-height: 1.55; padding: calc(var(--u) * 12) calc(var(--u) * 14); white-space: pre-wrap; }
.k { color: var(--js); }
.h { color: var(--node-bright); }
h3 { margin: 0 0 calc(var(--u) * 10); text-transform: none; }
ul { list-style: none; padding: 0; margin: 0; display: grid; gap: calc(var(--u) * 14); }
li { display: grid; grid-template-columns: calc(var(--u) * 34) 1fr; column-gap: calc(var(--u) * 12); align-items: center; opacity: 0.55; transition: opacity 0.3s; }
li.done { opacity: 1; }
.box { width: calc(var(--u) * 32); height: calc(var(--u) * 32); border: calc(var(--u) * 3) solid var(--line); background: var(--bg-deep); display: grid; place-items: center; }
.done .box { border-color: var(--js); background: var(--js); }
.box b { color: var(--bg-deep); font-family: var(--font-pixel); font-size: calc(var(--u) * 24); line-height: 1; }
.name { font-size: calc(var(--u) * 27); font-weight: 800; }
.out { grid-column: 2; font-size: calc(var(--u) * 20); color: var(--node-bright); }
.tag { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
