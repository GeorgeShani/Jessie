<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// A generic homework slide. Clicks 1..n tick the items; click n+1 shows the acceptance terminal.
const props = defineProps<{ items: string[]; terminal?: string; title?: string }>();
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="hw">
    <ul class="spec" :class="{ dense: props.items.length > 6 }">
      <li v-for="(s, i) in props.items" :key="i" :class="{ done: c > i }">
        <span class="box"><b v-if="c > i" class="j-pop">✓</b></span><span>{{ s }}</span>
      </li>
    </ul>
    <div class="run">
      <div v-if="c > props.items.length" class="j-term j-pop">
        <div class="j-term-bar"><i /><i /><i /><span>{{ props.title ?? "acceptance" }}</span></div>
        <pre class="j-term-body">{{ props.terminal }}</pre>
      </div>
      <p v-else class="peek j-dim">What does "done" look like? →</p>
    </div>
  </div>
</template>

<style scoped>
.hw { display: grid; grid-template-columns: 1fr 0.95fr; gap: calc(var(--u) * 36); align-items: start; }
.spec { list-style: none; padding: 0; margin: 0; display: grid; gap: calc(var(--u) * 16); }
.spec.dense { gap: calc(var(--u) * 9); }
.spec.dense li { font-size: calc(var(--u) * 25); }
.spec li { display: flex; gap: calc(var(--u) * 16); align-items: flex-start; font-size: calc(var(--u) * 29); font-weight: 700; opacity: 0.6; transition: opacity 0.3s; }
.spec li.done { opacity: 1; }
.box { flex: none; width: calc(var(--u) * 36); height: calc(var(--u) * 36); border: calc(var(--u) * 3) solid var(--line); background: var(--bg-deep); display: grid; place-items: center; margin-top: calc(var(--u) * 2); }
.done .box { border-color: var(--js); background: var(--js); }
.box b { color: var(--bg-deep); font-family: var(--font-pixel); font-size: calc(var(--u) * 28); line-height: 1; }
.j-term-body { margin: 0; font-size: calc(var(--u) * 23); white-space: pre-wrap; color: var(--node-bright); }
.peek { font-size: calc(var(--u) * 30); animation: j-blink 1.4s steps(1) infinite; margin-top: calc(var(--u) * 60); }
</style>
