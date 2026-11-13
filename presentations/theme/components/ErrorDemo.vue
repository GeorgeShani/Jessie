<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the error lands (the terminal shakes). Click 2: the lesson.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="wrap">
    <div class="j-term" :class="{ 'j-shake': c === 1 }" :key="c >= 1 ? 'hit' : 'calm'">
      <div class="j-term-bar"><i /><i /><i /><span>page.js</span></div>
      <pre class="j-term-body">
<span class="prompt">$</span> node page.js
<template v-if="c >= 1"><span class="err j-rise">/home/nino/page.js:1
console.log(document)
            ^

ReferenceError: document is not defined</span></template><template v-else><span class="j-caret" /></template></pre>
    </div>
    <p v-if="c >= 2" class="lesson j-pop j-glitch">This error is the whole lesson.</p>
    <p v-if="c >= 2" class="sub j-rise">There's no page. No <code>window</code>, no <code>document</code>. Nothing to draw on.</p>
  </div>
</template>

<style scoped>
.wrap { display: grid; gap: calc(var(--u) * 20); }
.prompt { color: var(--node-bright); }
.err { color: var(--red); display: block; }
.lesson { margin: calc(var(--u) * 6) 0 0; font-family: var(--font-pixel); font-weight: 700; font-size: calc(var(--u) * 58); color: var(--red); text-shadow: calc(var(--u) * 4) calc(var(--u) * 4) 0 var(--bg-deep); }
.sub { margin: 0; font-size: calc(var(--u) * 30); color: var(--cream-dim); }
</style>
