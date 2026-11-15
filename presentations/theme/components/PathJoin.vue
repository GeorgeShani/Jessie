<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: gluing path strings together. Click 2: path.join. Click 3: where is the file, relative to what?
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="pj">
    <section v-if="c >= 1" class="j-panel j-pop">
      <h3 class="j-kicker">glue the strings</h3>
      <pre class="code"><span class="k">const</span> file = dir + <span class="s">"/"</span> + name;</pre>
      <p class="res r">A hard-coded <code>/</code>: a Windows bug waiting for someone else.</p>
    </section>

    <section v-if="c >= 2" class="j-panel j-pop">
      <h3 class="j-kicker">let Node pick the separator</h3>
      <pre class="code"><span class="k">const</span> file = path.join(dir, name);</pre>
      <p class="res g"><code>data/books.json</code> on macOS, <code>data\books.json</code> on Windows.</p>
    </section>

    <section v-if="c >= 3" class="j-panel j-pop">
      <h3 class="j-kicker">relative to what?</h3>
      <pre class="code"><span class="k">process.cwd()</span>        <span class="d">// where you typed the command</span>
<span class="k">import.meta.dirname</span>  <span class="d">// where this file lives</span></pre>
      <p class="res g">Build data paths from the file's own folder.</p>
    </section>
  </div>
</template>

<style scoped>
.pj { display: grid; gap: calc(var(--u) * 10); }
.j-panel { padding: calc(var(--u) * 12) calc(var(--u) * 24); }
h3 { margin: 0 0 calc(var(--u) * 4); text-transform: none; }
.code { margin: 0; font-family: var(--font-code); font-size: calc(var(--u) * 23); line-height: 1.45; white-space: pre; }
.k { color: var(--js); }
.s { color: var(--node-bright); }
.d { color: var(--cream-dim); }
.res { margin: calc(var(--u) * 4) 0 0; font-size: calc(var(--u) * 22); font-weight: 700; }
.g { color: var(--node-bright); }
.r { color: var(--red); }
</style>
