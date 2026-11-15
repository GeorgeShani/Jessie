<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// The same 165 MB file, counted two ways. Click 1: the file. Click 2: readFile. Click 3: a stream.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="mb">
    <div class="row">
      <span class="lab">the file</span>
      <div class="track"><i class="bar file" :class="{ on: c >= 1 }" style="--w: 32%" /></div>
      <span class="val">165 MB</span>
    </div>
    <div class="row">
      <span class="lab"><code>readFile</code></span>
      <div class="track"><i class="bar whole" :class="{ on: c >= 2 }" style="--w: 100%" /></div>
      <span class="val r">{{ c >= 2 ? "520 MB" : "" }}</span>
    </div>
    <div class="row">
      <span class="lab">a stream</span>
      <div class="track"><i class="bar stream" :class="{ on: c >= 3 }" style="--w: 11.5%" /></div>
      <span class="val g">{{ c >= 3 ? "60 MB" : "" }}</span>
    </div>
  </div>
  <p v-if="c >= 3" class="tag j-rise">A stream's memory does <span class="j-hl">not depend on the file's size</span>.</p>
  <p class="foot j-dim">Memory in use while counting 3 million lines. Measured on Node 26: your numbers will differ, the shape will not.</p>
</template>

<style scoped>
.mb { display: grid; gap: calc(var(--u) * 22); margin-top: calc(var(--u) * 10); }
.row { display: grid; grid-template-columns: calc(var(--u) * 150) 1fr calc(var(--u) * 130); align-items: center; gap: calc(var(--u) * 16); }
.lab { font-size: calc(var(--u) * 27); font-weight: 800; }
.track { height: calc(var(--u) * 44); background: var(--bg-deep); border: calc(var(--u) * 3) solid var(--line); }
.bar { display: block; height: 100%; width: 0; transition: width 0.7s steps(8); }
.bar.on { width: var(--w); }
.file { background: var(--js); }
.whole { background: var(--red); }
.stream { background: var(--node-bright); }
.val { font-family: var(--font-pixel); font-size: calc(var(--u) * 30); font-weight: 700; }
.g { color: var(--node-bright); }
.r { color: var(--red); }
.tag { margin: calc(var(--u) * 22) 0 0; font-size: calc(var(--u) * 31); font-weight: 800; }
.foot { margin: calc(var(--u) * 10) 0 0; font-size: calc(var(--u) * 21); }
</style>
