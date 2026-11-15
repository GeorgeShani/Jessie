<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: .pipe() with a missing file. Click 2: pipeline() with the same missing file. Click 3: the rule.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="pp">
    <section>
      <h3 class="j-kicker">.pipe()</h3>
      <div class="j-term">
        <div class="j-term-bar"><i /><i /><i /><span>pipe-crash.js</span></div>
        <pre class="j-term-body">createReadStream(<span class="s">"nope.txt"</span>)
  .pipe(createWriteStream(<span class="s">"out.txt"</span>));
<template v-if="c >= 1"><span class="err j-rise">Error: Unhandled 'error' event
  ENOENT: no such file or directory</span>
<span class="err">process dies</span></template></pre>
      </div>
    </section>
    <section>
      <h3 class="j-kicker">pipeline()</h3>
      <div class="j-term">
        <div class="j-term-bar"><i /><i /><i /><span>upper.js</span></div>
        <pre class="j-term-body"><span class="k">try</span> {
  <span class="k">await</span> pipeline(read, upper, write);
} <span class="k">catch</span> (err) {
  console.log(err.code);
}
<template v-if="c >= 2"><span class="ok j-rise">pipeline failed: ENOENT</span>
<span class="ok">every stream closed</span></template></pre>
      </div>
    </section>
  </div>
  <p v-if="c >= 3" class="tag j-rise">Use <code>pipeline</code> from <code>node:stream/promises</code>, and <span class="j-hl">await</span> it.</p>
</template>

<style scoped>
.pp { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--u) * 18); margin-top: calc(var(--u) * 4); }
h3 { margin: 0 0 calc(var(--u) * 6); text-transform: none; }
.j-term-body { margin: 0; font-size: calc(var(--u) * 20); line-height: 1.5; padding: calc(var(--u) * 12) calc(var(--u) * 16); white-space: pre-wrap; min-height: calc(var(--u) * 250); }
.k { color: var(--js); }
.s { color: var(--node-bright); }
.err { color: var(--red); display: block; }
.ok { color: var(--node-bright); display: block; }
.tag { margin: calc(var(--u) * 14) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
