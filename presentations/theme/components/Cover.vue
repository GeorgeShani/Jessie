<script setup lang="ts">
import { useSlideContext } from "@slidev/client";
import { computed } from "vue";
import { mascotUrl } from "../lib/assets";
import Typewriter from "./Typewriter.vue";

// The title slide of every session. Give the slide `clicks: 1` so the pinned idea can appear on a click.
//   <Cover :n="1" title="What Node.js Actually Is" when="Tue 17 Nov · 20:00" pinned="..." />
defineProps<{ n: number; title: string; when?: string; pinned?: string; kicker?: string }>();
const { $clicks } = useSlideContext();
const shown = computed(() => $clicks.value >= 1);
</script>

<template>
  <div class="s-cover">
    <div>
      <div class="j-kicker j-rise" style="animation-delay: 0.15s">
        {{ kicker ?? "Node.js · JavaScript on the server" }}
      </div>
      <h1 class="j-title big j-rise" style="animation-delay: 0.3s">Session {{ n }}</h1>
      <h2 class="j-title sub j-hl"><Typewriter :text="title" :delay="900" :speed="48" /></h2>
      <div class="meta j-rise" style="animation-delay: 1.4s">
        <img class="seal" :src="mascotUrl('tsu-seal')" alt="TSU" />
        <span v-if="when" class="j-chip">{{ when }}</span>
        <span class="j-chip chip-alt">CS534 · optional workshop</span>
      </div>
      <p v-if="pinned" class="pinned" :class="{ shown }">{{ pinned }}</p>
    </div>
    <div class="hero">
      <img class="j-mascot j-bob" :src="mascotUrl('js')" alt="" />
    </div>
  </div>
</template>

<style scoped>
.pinned { opacity: 0; transform: translateY(calc(var(--u) * 26)) scale(0.96); transition: opacity 0.4s, transform 0.5s var(--ease-pop); }
.pinned.shown { opacity: 1; transform: none; }
</style>
