<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Four cards, one per click.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const kinds = [
  { name: "Readable", role: "a source", ex: "createReadStream(file) · process.stdin" },
  { name: "Writable", role: "a destination", ex: "createWriteStream(file) · process.stdout" },
  { name: "Duplex", role: "both at once", ex: "a network socket" },
  { name: "Transform", role: "changes data on the way through", ex: "compression · upper-casing" },
];
</script>

<template>
  <div class="grid">
    <section v-for="(k, i) in kinds" :key="k.name" class="j-panel" :class="{ on: c > i }">
      <template v-if="c > i">
        <h3 class="j-pop">{{ k.name }}</h3>
        <p class="role">{{ k.role }}</p>
        <p class="ex j-dim">{{ k.ex }}</p>
      </template>
    </section>
  </div>
</template>

<style scoped>
.grid { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--u) * 18); margin-top: calc(var(--u) * 6); }
section { min-height: calc(var(--u) * 190); opacity: 0.35; transition: opacity 0.3s; }
section.on { opacity: 1; }
h3 { margin: 0; font-family: var(--font-pixel); font-size: calc(var(--u) * 42); color: var(--js); }
.role { margin: calc(var(--u) * 6) 0 0; font-size: calc(var(--u) * 29); font-weight: 800; }
.ex { margin: calc(var(--u) * 8) 0 0; font-size: calc(var(--u) * 22); font-family: var(--font-code); }
</style>
