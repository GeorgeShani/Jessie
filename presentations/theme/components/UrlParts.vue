<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the URL splits. Click 2: what Node gives you. Click 3: what to do with ?limit=abc.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="j-term">
    <div class="j-term-bar"><i /><i /><i /><span>server.js</span></div>
    <pre class="j-term-body"><span class="k">const</span> url = <span class="k">new</span> URL(req.url, <span class="s">"http://localhost"</span>);</pre>
  </div>
  <div class="parts">
    <span class="p path" :class="{ on: c >= 1 }">/books</span><span class="p q" :class="{ on: c >= 1 }">?limit=2</span>
  </div>
  <div v-if="c >= 2" class="j-panel j-pop out">
    <p><code>url.pathname</code> → <b class="g">"/books"</b></p>
    <p><code>url.searchParams.get("limit")</code> → <b class="g">"2"</b> <span class="j-dim">(always text, or null)</span></p>
  </div>
  <p v-if="c >= 3" class="tag j-rise"><code>?limit=abc</code>: <span class="r">Number("abc")</span> is NaN. Decide: answer <span class="j-hl">400</span>.</p>
</template>

<style scoped>
.j-term-body { margin: 0; font-size: calc(var(--u) * 23); padding: calc(var(--u) * 10) calc(var(--u) * 18); white-space: pre-wrap; }
.k { color: var(--js); }
.s { color: var(--node-bright); }
.parts { margin: calc(var(--u) * 20) 0; font-family: var(--font-pixel); font-size: calc(var(--u) * 56); }
.p { padding: calc(var(--u) * 4) calc(var(--u) * 12); opacity: 0.4; transition: opacity 0.3s, background 0.3s, color 0.3s; }
.p.on.path { opacity: 1; background: var(--panel-2); color: var(--node-bright); }
.p.on.q { opacity: 1; background: var(--panel-2); color: var(--js); }
.out { padding: calc(var(--u) * 10) calc(var(--u) * 24); }
.out p { margin: calc(var(--u) * 4) 0; font-size: calc(var(--u) * 26); }
.g { color: var(--node-bright); }
.r { color: var(--red); }
.tag { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
