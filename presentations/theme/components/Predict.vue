<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useSlideContext } from "@slidev/client";

// Predict, then run. The browser column is REAL: it evaluates the three lines in a fresh blank iframe.
// The Node column is what a real `node` printed (a browser can't run Node).
const { $clicks } = useSlideContext();
const env = ref<"browser" | "node">("browser");
const ran = ref(false);
const runs = ref(0); // bumps on every run so the output animates again

watch(
  () => $clicks.value,
  (c) => {
    ran.value = c >= 1;
    env.value = c >= 2 ? "node" : "browser";
    if (c >= 1) runs.value++;
  },
  { immediate: true },
);

function realBrowserResult(): string {
  const frame = document.createElement("iframe");
  frame.style.display = "none";
  document.body.appendChild(frame);
  try {
    const w = frame.contentWindow as unknown as { eval: (s: string) => string };
    return w.eval("[typeof window, typeof document, typeof process].join(' ')");
  } finally {
    frame.remove();
  }
}
const browserOut = realBrowserResult();
const nodeOut = "undefined undefined object";
const output = computed(() => (env.value === "browser" ? browserOut : nodeOut));

function pick(e: "browser" | "node") {
  env.value = e;
  ran.value = true;
  runs.value++;
}
</script>

<template>
  <div class="predict">
    <div class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>three-lines.js</span></div>
      <pre class="j-term-body code">console.log(<span class="a">typeof window</span>);
console.log(<span class="a">typeof document</span>);
console.log(<span class="a">typeof process</span>);</pre>
    </div>

    <div class="right">
      <div class="tabs">
        <button class="j-btn" :class="{ on: env === 'browser' }" @click="pick('browser')">Browser</button>
        <button class="j-btn" :class="{ on: env === 'node' }" @click="pick('node')">Node</button>
      </div>
      <div class="j-term">
        <div class="j-term-bar">
          <i /><i /><i />
          <span>{{ env === "browser" ? "this browser, live" : "node, recorded" }}</span>
        </div>
        <div v-if="!ran" class="j-term-body wait"><span class="j-caret">predict first</span></div>
        <div v-else :key="runs + env" class="j-term-body out">
          <div v-for="(word, i) in output.split(' ')" :key="i" class="line j-rise" :style="{ animationDelay: i * 0.22 + 's' }">
            <span class="prompt">&gt;</span> <span :class="word === 'object' ? 'obj' : 'und'">{{ word }}</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.predict { display: grid; grid-template-columns: auto minmax(0, 1fr); gap: calc(var(--u) * 34); align-items: start; }
.code { font-size: calc(var(--u) * 28); line-height: 1.75; white-space: pre; }
.a { color: var(--js); }
.right { display: grid; gap: calc(var(--u) * 20); }
.tabs { display: flex; gap: calc(var(--u) * 14); }
.wait { color: var(--cream-dim); min-height: calc(var(--u) * 150); display: grid; align-items: center; }
.out { min-height: calc(var(--u) * 150); font-size: calc(var(--u) * 34); }
.line { display: block; }
.prompt { color: var(--node); }
.obj { color: var(--node-bright); }
.und { color: var(--red); }
</style>
