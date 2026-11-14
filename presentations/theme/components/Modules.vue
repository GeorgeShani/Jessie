<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: ES Modules. Click 2: CommonJS. Click 3: what happens when the two are mixed up.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="mods">
    <section class="j-panel" :class="{ dim: c < 1 }">
      <h3 class="j-kicker">ES Modules <small>the modern way</small></h3>
      <pre class="code"><span class="k">import</span> { greet } <span class="k">from</span> <span class="s">"./greet.js"</span>;

<span class="k">export function</span> greet(name) {
  <span class="k">return</span> `Hello, ${name}!`;
}</pre>
      <p class="note">Switched on with <code>"type": "module"</code> in <code>package.json</code>.</p>
    </section>

    <section class="j-panel" :class="{ dim: c < 2 }">
      <h3 class="j-kicker">CommonJS <small>half the ecosystem still uses it</small></h3>
      <pre class="code"><span class="k">const</span> { greet } = <span class="k">require</span>(<span class="s">"./greet.js"</span>);

module.exports = { greet };</pre>
      <p class="note">The default when there is no <code>"type"</code> field.</p>
    </section>
  </div>

  <div v-if="c >= 3" class="j-term j-pop clash">
    <div class="j-term-bar"><i /><i /><i /><span>no "type": "module"</span></div>
    <pre class="j-term-body"><span class="p">$</span> node info.js
<span class="err">SyntaxError: Cannot use import statement outside a module</span></pre>
  </div>
  <p v-if="c >= 3" class="tag j-rise">One project, <span class="j-hl">one style</span>. Add <code>"type": "module"</code> and write <code>import</code>.</p>
</template>

<style scoped>
.mods { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--u) * 24); }
.j-panel { transition: opacity 0.4s; }
.dim { opacity: 0.15; }
h3 { margin: 0 0 calc(var(--u) * 12); }
h3 small { color: var(--cream-dim); font-weight: 600; font-size: 0.7em; margin-left: calc(var(--u) * 8); text-transform: none; letter-spacing: 0; }
.code { margin: 0; font-family: var(--font-code); font-size: calc(var(--u) * 25); line-height: 1.45; white-space: pre-wrap; }
.k { color: var(--js); }
.s { color: var(--node-bright); }
.note { margin: calc(var(--u) * 12) 0 0; font-size: calc(var(--u) * 25); color: var(--cream-dim); }
.clash { margin-top: calc(var(--u) * 20); }
.p { color: var(--node-bright); }
.err { color: var(--red); }
.tag { margin: calc(var(--u) * 16) 0 0; font-size: calc(var(--u) * 30); font-weight: 800; }
</style>
