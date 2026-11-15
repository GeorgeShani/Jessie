<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the body arrives in pieces. Click 2: join them. Click 3: only now parse.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const chunks = ['{"ti', 'tle":"Du', 'ne"}'];
</script>

<template>
  <div class="bc">
    <div class="chunks">
      <span v-for="(k, i) in chunks" :key="i" class="chunk" :class="{ on: c >= 1 }" :style="{ transitionDelay: i * 0.25 + 's' }">{{ k }}</span>
    </div>
    <p class="cap j-dim">for await (const chunk of req)</p>
    <div v-if="c >= 2" class="j-term j-pop">
      <div class="j-term-bar"><i /><i /><i /><span>readJson</span></div>
      <pre class="j-term-body"><span class="k">const</span> text = Buffer.concat(chunks).toString();   <span class="d">// {"title":"Dune"}</span><template v-if="c >= 3">
<span class="k">return</span> JSON.parse(text);                        <span class="d">// { title: "Dune" }</span></template></pre>
    </div>
  </div>
  <p v-if="c >= 3" class="tag j-rise"><span class="r">JSON.parse(chunk)</span> on one piece throws. Parse the <span class="j-hl">whole</span> body.</p>
</template>

<style scoped>
.chunks { display: flex; gap: calc(var(--u) * 14); font-family: var(--font-code); font-size: calc(var(--u) * 34); }
.chunk { padding: calc(var(--u) * 8) calc(var(--u) * 16); background: var(--panel-2); border: calc(var(--u) * 3) solid var(--line); opacity: 0; transform: translateX(calc(var(--u) * -40)); transition: opacity 0.3s steps(3), transform 0.4s steps(4); }
.chunk.on { opacity: 1; transform: none; }
.cap { margin: calc(var(--u) * 8) 0 calc(var(--u) * 16); font-family: var(--font-code); font-size: calc(var(--u) * 22); }
.j-term-body { margin: 0; font-size: calc(var(--u) * 21); line-height: 1.6; padding: calc(var(--u) * 10) calc(var(--u) * 18); white-space: pre-wrap; }
.k { color: var(--js); }
.d { color: var(--cream-dim); }
.r { color: var(--red); }
.tag { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
