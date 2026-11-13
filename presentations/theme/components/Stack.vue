<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Engine vs runtime, built up one layer per click: V8, then libuv, then Node's APIs, then your code drops through.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

</script>

<template>
  <div class="stack">
    <div class="col">
      <i v-if="c >= 4" class="packet" title="your code, running down through the layers" />
      <div class="slot">
        <div v-if="c >= 4" :key="'code'" class="layer code j-rise"><code>console.log("hi")</code></div>
      </div>
      <div class="slot">
        <div v-if="c >= 3" class="layer apis j-pop"><b>Node APIs</b><span>fs · http · process · path</span></div>
      </div>
      <div class="slot">
        <div v-if="c >= 2" class="layer uv j-pop"><b>libuv</b><span>event loop · thread pool · sockets</span></div>
      </div>
      <div class="slot">
        <div v-if="c >= 1" class="layer v8 j-pop"><b>V8 engine</b><span>parses &amp; runs JavaScript</span></div>
      </div>
    </div>
    <div class="brace">
      <span v-if="c >= 3" class="j-chip j-pop">RUNTIME</span>
      <span v-if="c >= 3" class="j-pop eq">= Node.js: an engine plus the outside world</span>
    </div>
  </div>
</template>

<style scoped>
.stack { display: grid; gap: calc(var(--u) * 24); }
.brace { display: flex; align-items: center; gap: calc(var(--u) * 16); min-height: calc(var(--u) * 50); font-size: calc(var(--u) * 32); font-weight: 800; }
.eq { color: var(--cream); }
.col { display: grid; gap: calc(var(--u) * 14); position: relative; }
.slot { height: calc(var(--u) * 96); position: relative; }
.layer { position: relative; height: 100%; display: flex; align-items: center; justify-content: space-between; padding: 0 calc(var(--u) * 28); box-shadow: calc(var(--u) * 7) calc(var(--u) * 7) 0 var(--bg-deep); color: var(--bg-deep); overflow: hidden; }
.layer b { font-family: var(--font-pixel); font-size: calc(var(--u) * 40); white-space: nowrap; }
.layer span { font-size: calc(var(--u) * 28); font-weight: 800; text-align: right; white-space: nowrap; }
.v8 { background: var(--js); }
.uv { background: var(--node-bright); }
.apis { background: var(--cream); }
.code { background: var(--panel-2); color: var(--js); border: calc(var(--u) * 3) dashed var(--js); justify-content: center; font-size: calc(var(--u) * 32); box-shadow: none; }
.code code { background: none; }
.packet { position: absolute; left: 50%; top: calc(var(--u) * 50); width: calc(var(--u) * 22); height: calc(var(--u) * 22); margin-left: calc(var(--u) * -11); background: var(--js); z-index: 6; box-shadow: 0 0 0 calc(var(--u) * 4) var(--bg-deep), 0 0 calc(var(--u) * 20) rgba(247, 223, 30, 0.8); animation: fall 2.4s steps(20) infinite; }
@keyframes fall { 0% { top: calc(var(--u) * 50); opacity: 1; } 80% { top: calc(var(--u) * 380); opacity: 1; } 100% { top: calc(var(--u) * 380); opacity: 0; } }
</style>
