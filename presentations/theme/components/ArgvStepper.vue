<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// `node info.js Nino` splits into process.argv, one slot per click.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const tokens = ["node", "info.js", "Nino"];
const slots = [
  { value: "'/usr/bin/node'", why: "the Node binary" },
  { value: "'/home/nino/info.js'", why: "your script" },
  { value: "'Nino'", why: "your arguments start here" },
];
</script>

<template>
  <div class="argv">
    <div class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>terminal</span></div>
      <div class="j-term-body cmd">
        <span class="prompt">$</span>
        <span v-for="(t, i) in tokens" :key="t" class="tok" :class="{ now: c === i + 1, seen: c > i + 1 }">{{ t }}</span>
      </div>
    </div>

    <div class="arrow-down" :class="{ on: c >= 1 }">▼ process.argv</div>

    <div class="array j-panel">
      <div class="bracket">[</div>
      <div v-for="(s, i) in slots" :key="i" class="slot" :class="{ filled: c > i }">
        <template v-if="c > i">
          <span class="idx">{{ i }}</span>
          <code class="val j-pop">{{ s.value }}</code>
          <span class="why j-rise">← {{ s.why }}</span>
        </template>
        <template v-else>
          <span class="idx dim">{{ i }}</span>
          <span class="empty">...</span>
        </template>
      </div>
      <div class="bracket">]</div>
    </div>
  </div>
</template>

<style scoped>
.argv { display: grid; gap: calc(var(--u) * 16); }
.cmd { font-size: calc(var(--u) * 36); display: flex; gap: calc(var(--u) * 20); align-items: center; }
.prompt { color: var(--node-bright); }
.tok { padding: 0 calc(var(--u) * 10); border-bottom: calc(var(--u) * 5) solid transparent; transition: all 0.3s; }
.tok.now { color: var(--bg-deep); background: var(--js); border-color: var(--js); animation: j-pulse-ring 0.9s ease-out; }
.tok.seen { color: var(--js); border-color: var(--js); }
.arrow-down { font-family: var(--font-pixel); color: var(--line); font-size: calc(var(--u) * 29); transition: color 0.3s; }
.arrow-down.on { color: var(--js); }
.array { display: grid; gap: calc(var(--u) * 10); font-family: var(--font-code); }
.bracket { font-size: calc(var(--u) * 32); color: var(--cream-dim); line-height: 1; }
.slot { display: flex; align-items: center; gap: calc(var(--u) * 16); font-size: calc(var(--u) * 30); min-height: calc(var(--u) * 46); padding-left: calc(var(--u) * 20); }
.idx { color: var(--bg-deep); background: var(--node-bright); width: calc(var(--u) * 38); height: calc(var(--u) * 38); display: grid; place-items: center; font-weight: 700; }
.idx.dim { background: var(--line); }
.empty { color: var(--line); }
.why { font-family: var(--font-body); font-size: calc(var(--u) * 29); color: var(--cream-dim); }
</style>
