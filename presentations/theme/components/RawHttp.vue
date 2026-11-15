<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// A raw POST request, part by part. Clicks 1-4 light up one part each; click 5 shows the response.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const notes = ["", "the request line: method, path, version", "headers: how the request describes itself", "a blank line ends the headers", "the body: here, JSON"];
</script>

<template>
  <div class="rh">
    <section class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>what the client sends</span></div>
      <pre class="j-term-body"><span :class="{ on: c === 1 }">POST /books HTTP/1.1</span>
<span :class="{ on: c === 2 }">Host: localhost:3000
Content-Type: application/json
Content-Length: 21</span>
<span :class="{ on: c === 3 }">&nbsp;</span>
<span :class="{ on: c === 4 }">{"title":"Dune"}</span></pre>
    </section>
    <section v-if="c >= 5" class="j-term j-pop">
      <div class="j-term-bar"><i /><i /><i /><span>what the server answers</span></div>
      <pre class="j-term-body"><span class="on">HTTP/1.1 201 Created</span>
<span class="on">Content-Type: application/json</span>
&nbsp;
<span class="on">{"id":4,"title":"Dune"}</span></pre>
    </section>
  </div>
  <p class="note" :class="{ g: c >= 1 && c <= 4 }">{{ c >= 5 ? "Status line, headers, blank line, body: the same shape." : notes[c] || "HTTP is just text." }}</p>
</template>

<style scoped>
.rh { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--u) * 14); align-items: start; }
.j-term-body { margin: 0; font-size: calc(var(--u) * 18); line-height: 1.55; padding: calc(var(--u) * 10) calc(var(--u) * 14); white-space: pre; }
.j-term-body span { opacity: 0.4; transition: opacity 0.3s, color 0.3s; }
.j-term-body span.on { opacity: 1; color: var(--js); }
.note { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 26); font-weight: 800; min-height: calc(var(--u) * 40); }
.g { color: var(--node-bright); }
</style>
