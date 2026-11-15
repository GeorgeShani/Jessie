<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Three families, one per click. Click 4: the most common sin.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const groups = [
  { label: "2xx · it worked", cls: "g", codes: [["200", "OK"], ["201", "Created"], ["204", "No Content"]] },
  { label: "4xx · the client's fault", cls: "y", codes: [["400", "Bad Request"], ["401", "Who are you?"], ["403", "Not allowed"], ["404", "Not Found"], ["405", "Wrong method"], ["409", "Conflict"], ["429", "Too many"]] },
  { label: "5xx · the server's fault", cls: "r", codes: [["500", "Server error"]] },
];
</script>

<template>
  <div class="sc">
    <section v-for="(g, i) in groups" :key="g.label" v-show="c > i" class="j-panel j-pop">
      <h3 class="j-kicker" :class="g.cls">{{ g.label }}</h3>
      <div class="codes">
        <span v-for="[n, t] in g.codes" :key="n" class="code"><b :class="g.cls">{{ n }}</b> {{ t }}</span>
      </div>
    </section>
  </div>
  <p v-if="c >= 4" class="tag j-rise">The most common sin: <span class="r">200</span> with an error inside the body.</p>
</template>

<style scoped>
.sc { display: grid; gap: calc(var(--u) * 12); }
.j-panel { padding: calc(var(--u) * 12) calc(var(--u) * 24); }
h3 { margin: 0 0 calc(var(--u) * 6); text-transform: none; }
.codes { display: flex; flex-wrap: wrap; gap: calc(var(--u) * 8) calc(var(--u) * 22); }
.code { font-size: calc(var(--u) * 25); font-weight: 700; }
.code b { font-family: var(--font-pixel); font-size: calc(var(--u) * 30); margin-right: calc(var(--u) * 4); }
.g { color: var(--node-bright); }
.y { color: var(--js); }
.r { color: var(--red); }
.tag { margin: calc(var(--u) * 10) 0 0; font-size: calc(var(--u) * 28); font-weight: 800; }
</style>
