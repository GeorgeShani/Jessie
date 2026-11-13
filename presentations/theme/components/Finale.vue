<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { useSlideContext } from "@slidev/client";
import { burstConfetti } from "../lib/fx.js";

// Confetti when the slide arrives, and again on every click or arrow press.
const { $clicks } = useSlideContext();
const canvas = ref<HTMLCanvasElement>();
const root = ref<HTMLElement>();

function burst(x?: number, y?: number) {
  const el = canvas.value;
  if (!el) return;
  // Pointer coordinates are on screen; the canvas lives in the scaled slide, so convert.
  const r = el.getBoundingClientRect();
  const k = el.clientWidth / (r.width || 1);
  burstConfetti(el, { x: x === undefined ? undefined : (x - r.left) * k, y: y === undefined ? undefined : (y - r.top) * k });
}

onMounted(() => setTimeout(() => burst(), 450));
watch(() => $clicks.value, () => burst());
</script>

<template>
  <div ref="root" class="finale" @click="(e: MouseEvent) => burst(e.clientX, e.clientY)">
    <canvas ref="canvas" class="fx" />
    <slot />
  </div>
</template>

<style scoped>
.finale { position: relative; height: 100%; }
.fx { position: absolute; left: calc(var(--u) * -84); right: calc(var(--u) * -84); top: calc(var(--u) * -56); bottom: calc(var(--u) * -70); width: calc(100% + var(--u) * 168); height: calc(100% + var(--u) * 126); pointer-events: none; z-index: 30; }
</style>
