<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: two requests that wait (the loop is free): both done after 2 s. Click 2: two requests that work (the loop is stuck): 4 s.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="bl">
    <section class="lane j-panel">
      <h3 class="j-kicker">/async: waiting</h3>
      <div class="track"><i class="bar a" :class="{ grow: c >= 1 }" /><i class="bar b" :class="{ grow: c >= 1 }" /></div>
      <p v-if="c >= 1" class="res j-pop g">Both answered after <b>2 s</b></p>
    </section>
    <section class="lane j-panel">
      <h3 class="j-kicker">/blocking: working</h3>
      <div class="track"><i class="bar a red" :class="{ grow: c >= 2 }" /><i class="bar b red later" :class="{ grow: c >= 2 }" /></div>
      <p v-if="c >= 2" class="res j-pop r">The second one waited: <b>4 s</b></p>
    </section>
  </div>
  <p v-if="c >= 2" class="tag j-rise">Blocking one request froze <span class="j-hl">everyone</span>.</p>
</template>

<style scoped>
.bl { display: grid; gap: calc(var(--u) * 18); }
.lane h3 { margin: 0 0 calc(var(--u) * 10); }
.track { position: relative; height: calc(var(--u) * 78); background: rgba(0, 0, 0, 0.25); }
.bar { position: absolute; left: 0; height: calc(var(--u) * 32); width: 0; background: var(--node-bright); transition: width 1.2s steps(10); }
.bar.a { top: calc(var(--u) * 4); }
.bar.b { top: calc(var(--u) * 42); }
.bar.red { background: var(--red); }
.bar.grow { width: 50%; }
.bar.red.later.grow { left: 50%; width: 50%; transition-delay: 1.2s; }
.res { margin: calc(var(--u) * 10) 0 0; font-size: calc(var(--u) * 27); font-weight: 700; }
.g { color: var(--node-bright); }
.r { color: var(--red); }
.tag { margin: calc(var(--u) * 8) 0 0; font-size: calc(var(--u) * 29); font-weight: 800; }
</style>
