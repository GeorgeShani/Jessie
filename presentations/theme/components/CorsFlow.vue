<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the request reaches the server. Click 2: the browser refuses to hand over the answer. Click 3: the server names an allowed origin.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const steps = computed(() => {
  const list = [
    { who: "page", text: "fetch('http://localhost:3000/books')  from  http://localhost:5500" },
  ];
  if (c.value >= 1) list.push({ who: "api", text: "The server receives it, runs the route and answers 200 with the data." });
  if (c.value === 2) list.push({ who: "bad", text: "The browser looks for Access-Control-Allow-Origin. Missing. It refuses to give the page the answer: a CORS error." });
  if (c.value >= 3) list.push({ who: "ok", text: "Access-Control-Allow-Origin: http://localhost:5500  The browser compares it with the page's origin: same. The page gets the answer." });
  return list;
});
</script>

<template>
  <div class="cf">
    <div class="actors">
      <div class="j-panel a"><b>Page</b><small>:5500</small></div>
      <div class="j-panel a ref"><b>Browser</b><small>the referee</small></div>
      <div class="j-panel a"><b>API</b><small>:3000</small></div>
    </div>
    <ol>
      <li v-for="(s, i) in steps" :key="i + s.who" class="j-pop" :class="s.who">{{ s.text }}</li>
    </ol>
  </div>
</template>

<style scoped>
.actors { display: grid; grid-template-columns: repeat(3, 1fr); gap: calc(var(--u) * 16); margin: calc(var(--u) * 8) 0 calc(var(--u) * 16); }
.a { text-align: center; padding: calc(var(--u) * 10); }
.a b { display: block; font-family: var(--font-pixel); font-size: calc(var(--u) * 28); }
.a small { color: var(--cream-dim); font-size: calc(var(--u) * 20); font-family: var(--font-code); }
.ref { border-color: var(--js); }
ol { list-style: none; padding: 0; margin: 0; display: grid; gap: calc(var(--u) * 12); }
li { background: var(--panel); border-left: calc(var(--u) * 6) solid var(--line); padding: calc(var(--u) * 10) calc(var(--u) * 16); font-size: calc(var(--u) * 24); line-height: 1.35; font-weight: 700; }
li.bad { border-left-color: var(--red); color: var(--red); }
li.ok { border-left-color: var(--node-bright); color: var(--node-bright); }
li.page { border-left-color: var(--js); }
</style>
