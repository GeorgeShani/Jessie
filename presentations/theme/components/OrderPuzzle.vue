<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// The puzzle: predict first. Each click reveals the next line of output, in the order Node prints it.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const out = [
  { text: "1. sync", why: "the file runs top to bottom first" },
  { text: "4. sync, end of file", why: "still the same synchronous run" },
  { text: "3. promise", why: "a microtask: runs before the next phase" },
  { text: "2. setTimeout 0", why: "a timer: waits for the next loop turn" },
];
</script>

<template>
  <div class="puzzle">
    <div class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>order.js</span></div>
      <pre
        class="j-term-body code"
      ><span class="k">console</span>.log(<span class="s">"1. sync"</span>);

<span class="k">setTimeout</span>(() =&gt; {
  console.log(<span class="s">"2. setTimeout 0"</span>);
}, 0);

Promise.resolve().then(() =&gt; {
  console.log(<span class="s">"3. promise"</span>);
});

console.log(<span class="s">"4. sync, end of file"</span>);</pre>
    </div>
    <div class="j-term">
      <div class="j-term-bar"><i /><i /><i /><span>node order.js</span></div>
      <div class="j-term-body res">
        <p v-if="c === 0" class="j-dim">Predict the order first →</p>
        <div
          v-for="(o, i) in out"
          v-show="c > i"
          :key="o.text"
          class="row j-pop"
        >
          <span class="g">{{ o.text }}</span
          ><small>{{ o.why }}</small>
        </div>
      </div>
    </div>
  </div>
  <p v-if="c >= 4" class="tag j-rise">
    Written <span class="j-hl">second</span>, printed
    <span class="j-hl">last</span>. Promise callbacks jump the queue.
  </p>
</template>

<style scoped>
.puzzle {
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: calc(var(--u) * 20);
  align-items: start;
}
.j-term-body {
  margin: 0;
  font-size: calc(var(--u) * 20);
  padding: calc(var(--u) * 12) calc(var(--u) * 18);
  min-height: calc(var(--u) * 260);
}
.code {
  white-space: pre;
  line-height: 1.45;
}
.res {
  white-space: pre-wrap;
}
.k {
  color: var(--js);
}
.s {
  color: var(--node-bright);
}
.g {
  color: var(--node-bright);
}
.row {
  display: grid;
  margin-bottom: calc(var(--u) * 8);
}
.row small {
  font-family: var(--font-body);
  font-size: calc(var(--u) * 19);
  color: var(--cream-dim);
}
.tag {
  margin: calc(var(--u) * 14) 0 0;
  font-size: calc(var(--u) * 28);
  font-weight: 800;
}
</style>
