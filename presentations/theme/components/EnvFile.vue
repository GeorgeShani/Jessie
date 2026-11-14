<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the variable is missing. Click 2: a .env file supplies it. Click 3: the file stays out of Git.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="env">
    <div class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>info.js</span></div>
      <pre class="j-term-body"><span class="k">const</span> word = process.env.GREETING ?? <span class="s">"Hello"</span>;</pre>
    </div>

    <div v-if="c >= 1" class="j-term j-pop">
      <div class="j-term-bar"><i /><i /><i /><span>terminal</span></div>
      <pre class="j-term-body"><span class="p">$</span> node -p "process.env.GREETING"
<span class="y">undefined</span><template v-if="c >= 2">

<span class="p">$</span> node --env-file=.env info.js Nino
<span class="g">Hi, Nino!</span></template></pre>
    </div>

    <div v-if="c >= 2" class="j-term j-pop file">
      <div class="j-term-bar"><i /><i /><i /><span>.env</span></div>
      <pre class="j-term-body">GREETING=Hi</pre>
    </div>
  </div>
  <p v-if="c >= 3" class="tag j-rise">Never commit <code>.env</code>. Commit <code>.env.example</code>: the names, no values.</p>
</template>

<style scoped>
.env { display: grid; gap: calc(var(--u) * 10); }
.j-term-body { margin: 0; font-size: calc(var(--u) * 23); padding: calc(var(--u) * 12) calc(var(--u) * 20); white-space: pre-wrap; }
.k { color: var(--js); }
.s { color: var(--node-bright); }
.p { color: var(--node-bright); }
.g { color: var(--node-bright); }
.y { color: var(--js); }
.file { width: 60%; }
.tag { margin: calc(var(--u) * 8) 0 0; font-size: calc(var(--u) * 25); font-weight: 800; }
</style>
