<script setup lang="ts">
import { computed } from "vue";

// A titled code block. The code lives here, under a name, so slide markdown never has to parse it.
const props = defineProps<{ preset: string }>();

const presets: Record<string, { title: string; code: string }> = {
  server: {
    title: "src/server.js",
    code: `import http from "node:http";

const server = http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ hello: "world" }));
});

server.listen(3000);`,
  },
};

const p = computed(() => presets[props.preset] ?? { title: props.preset, code: "" });
</script>

<template>
  <div class="j-term">
    <div class="j-term-bar"><i /><i /><i /><span>{{ p.title }}</span></div>
    <pre class="j-term-body">{{ p.code }}</pre>
  </div>
</template>

<style scoped>
.j-term-body { margin: 0; font-size: calc(var(--u) * 23); line-height: 1.55; padding: calc(var(--u) * 12) calc(var(--u) * 20); white-space: pre-wrap; }
</style>
