<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// What is in the folder, and which of it goes into Git. Click 1: node_modules appears. Click 2: the lock file. Click 3: .gitignore.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const files = [
  { name: "info.js", git: true, at: 0, why: "your code" },
  { name: "greet.js", git: true, at: 0, why: "your code" },
  { name: "package.json", git: true, at: 0, why: "the recipe" },
  { name: "node_modules/", git: false, at: 1, why: "npm can rebuild it: never commit" },
  { name: "package-lock.json", git: true, at: 2, why: "exact versions: always commit" },
  { name: ".env", git: false, at: 3, why: "your secrets: never commit" },
  { name: ".env.example", git: true, at: 3, why: "the names, no values" },
  { name: ".gitignore", git: true, at: 3, why: "lists node_modules and .env" },
];
</script>

<template>
  <ul class="files">
    <li v-for="f in files" v-show="c >= f.at" :key="f.name" class="j-pop" :class="{ no: !f.git }">
      <span class="mark">{{ f.git ? "✓" : "✗" }}</span>
      <code>{{ f.name }}</code>
      <span class="why">{{ f.why }}</span>
    </li>
  </ul>
  <p class="legend j-dim"><span class="j-green">✓</span> goes into Git &nbsp; <span class="red">✗</span> stays out</p>
</template>

<style scoped>
.files { list-style: none; padding: 0; margin: 0; display: grid; gap: calc(var(--u) * 6); }
li { display: grid; grid-template-columns: calc(var(--u) * 40) calc(var(--u) * 330) 1fr; column-gap: calc(var(--u) * 24); align-items: center; min-height: calc(var(--u) * 44); }
.mark { font-family: var(--font-pixel); font-size: calc(var(--u) * 36); color: var(--node-bright); }
.no .mark { color: var(--red); }
code { font-size: calc(var(--u) * 26); justify-self: start; white-space: nowrap; }
.why { font-size: calc(var(--u) * 25); color: var(--cream-dim); font-weight: 700; }
.legend { margin: calc(var(--u) * 10) 0 0; font-size: calc(var(--u) * 23); }
.red { color: var(--red); }
</style>
