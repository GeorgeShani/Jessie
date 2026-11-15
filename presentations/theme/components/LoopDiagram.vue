<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1-4 light up the phases in turn. Click 5 shows the microtask box emptying between every step.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const phases = ["timers", "I/O callbacks", "setImmediate", "close handlers"];
</script>

<template>
  <div class="loop">
    <div class="phases">
      <div v-for="(p, i) in phases" :key="p" class="phase j-panel" :class="{ on: c === i + 1 }">
        <small>{{ i + 1 }}</small>{{ p }}
      </div>
    </div>
    <p class="loop-arrow j-dim">↻ ...and round again, forever</p>
    <div class="micro j-panel" :class="{ on: c >= 5 }">
      <b>microtasks</b>
      <span>Promise callbacks. The whole queue empties <u>between every step above</u>.</span>
    </div>
  </div>
</template>

<style scoped>
.loop :is(.phase, .micro) { border: 0; box-shadow: none; }
.loop { display: grid; gap: calc(var(--u) * 16); }
.phases { display: grid; grid-template-columns: repeat(4, 1fr); gap: calc(var(--u) * 14); }
.phase { text-align: center; font-weight: 800; font-size: calc(var(--u) * 27); padding: calc(var(--u) * 20) calc(var(--u) * 8); opacity: 0.55; transition: opacity 0.3s, background 0.3s, border-color 0.3s; }
.phase small { display: block; font-family: var(--font-pixel); color: var(--js); font-size: calc(var(--u) * 30); }
.phase.on { opacity: 1; background: var(--panel-2); }
.loop-arrow { margin: 0; text-align: center; font-size: calc(var(--u) * 25); }
.micro { display: grid; gap: calc(var(--u) * 4); text-align: center; font-size: calc(var(--u) * 26); opacity: 0.4; transition: opacity 0.4s, border-color 0.4s; }
.micro b { font-family: var(--font-pixel); color: var(--node-bright); font-size: calc(var(--u) * 32); }
.micro.on { opacity: 1; }
</style>
