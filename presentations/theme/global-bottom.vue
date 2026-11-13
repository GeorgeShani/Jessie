<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from "vue";
import { startPixelField } from "./lib/fx.js";

// Lives under every slide and never remounts, so the drifting pixels keep moving across transitions.
const canvas = ref<HTMLCanvasElement>();
let stop: (() => void) | undefined;
onMounted(() => canvas.value && (stop = startPixelField(canvas.value, { count: 54 })));
onBeforeUnmount(() => stop?.());
</script>

<template>
  <div class="bg j-backdrop">
    <div class="bg j-grid" />
    <canvas ref="canvas" class="bg" />
    <div class="bg vignette" />
  </div>
</template>

<style scoped>
.bg { position: absolute; inset: 0; width: 100%; height: 100%; }
.j-grid { opacity: 0.55; }
.vignette { background: radial-gradient(ellipse at center, transparent 55%, rgba(0, 0, 0, 0.45)); pointer-events: none; }
</style>
