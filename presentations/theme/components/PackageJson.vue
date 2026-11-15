<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// The same package.json, one field explained per click.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const notes = [
  { key: "type", text: "Which module style: import (module) or require (the default)." },
  { key: "scripts", text: "Named commands. npm start runs the start one." },
  { key: "dependencies", text: "Code your program needs to run." },
  { key: "devDependencies", text: "Code you only need while building and testing (Vitest, from session 9)." },
];
</script>

<template>
  <div class="pj">
    <pre class="j-term-body j-term file"><span class="b">{</span>
<span :class="{ on: c === 1 }">  "name": "info",
  "type": "module",</span>
<span :class="{ on: c === 2 }">  "scripts": {
    "start": "node info.js"
  },</span>
<span :class="{ on: c === 3 }">  "dependencies": {
    "chalk": "^6.0.1"
  },</span>
<span :class="{ on: c === 4 }">  "devDependencies": {
    "vitest": "5.1.0"
  }</span>
<span class="b">}</span></pre>

    <div class="side">
      <p v-if="c === 0" class="peek j-dim">What does each field do? →</p>
      <div v-for="(n, i) in notes" v-show="c === i + 1" :key="n.key" class="note j-panel j-pop">
        <h3 class="j-kicker">{{ n.key }}</h3>
        <p>{{ n.text }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.pj { display: grid; grid-template-columns: 1.15fr 0.85fr; gap: calc(var(--u) * 28); align-items: start; }
.file { margin: 0; font-family: var(--font-code); font-size: calc(var(--u) * 22); line-height: 1.4; padding: calc(var(--u) * 14) calc(var(--u) * 22); white-space: pre; overflow: hidden; }
.file span {
  display: inline; opacity: 0.45; transition: opacity 0.3s, color 0.3s; }
.file span.on { opacity: 1; color: var(--js); }
.file .b { opacity: 1; color: var(--cream-dim); }
.note h3 { margin: 0 0 calc(var(--u) * 8); }
.note p { margin: 0; font-size: calc(var(--u) * 30); font-weight: 700; line-height: 1.3; }
.peek { font-size: calc(var(--u) * 31); animation: j-blink 1.4s steps(1) infinite; margin-top: calc(var(--u) * 40); }
</style>
