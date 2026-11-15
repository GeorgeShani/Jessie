<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// One click per tool. The question to ask: what should ONE failure mean?
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const rows = [
  { fn: "Promise.all", when: "one fails", result: "rejects at once. The other results are lost." },
  { fn: "Promise.allSettled", when: "one fails", result: "waits for all and reports every outcome." },
  { fn: "Promise.race", when: "first to finish", result: "wins. This is how a timeout is built." },
];
</script>

<template>
  <div class="cb">
    <div v-for="(r, i) in rows" v-show="c > i" :key="r.fn" class="j-panel row j-pop">
      <code>{{ r.fn }}</code><span class="when">{{ r.when }}</span><span>{{ r.result }}</span>
    </div>
  </div>
  <p v-if="c >= 3" class="tag j-rise">The choice is a decision about <span class="j-hl">what a failure means</span>.</p>
</template>

<style scoped>
.cb { display: grid; gap: calc(var(--u) * 14); }
.row { display: grid; grid-template-columns: calc(var(--u) * 270) calc(var(--u) * 190) 1fr; align-items: center; gap: calc(var(--u) * 16); font-size: calc(var(--u) * 26); font-weight: 700; }
code { font-size: calc(var(--u) * 25); }
.when { color: var(--js); }
.tag { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
