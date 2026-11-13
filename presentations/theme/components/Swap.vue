<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the browser's powers fall away. Click 2: the server's powers pop in.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const gone = ["document", "window", "the DOM", "alert()", "localStorage"];
const gained = ["a filesystem", "process", "a socket to listen on"];
</script>

<template>
  <div class="swap">
    <section class="panel j-panel">
      <h3 class="j-kicker">In the browser</h3>
      <ul>
        <li v-for="(g, i) in gone" :key="g" :class="{ away: c >= 1 }" :style="{ animationDelay: i * 0.09 + 's' }">
          <code>{{ g }}</code>
        </li>
      </ul>
    </section>

    <div class="mid" :class="{ on: c >= 1 }">▶</div>

    <section class="panel j-panel server" :class="{ lit: c >= 2 }">
      <h3 class="j-kicker">On a server</h3>
      <ul>
        <li v-for="(g, i) in gained" :key="g">
          <code v-if="c >= 2" class="j-pop" :style="{ animationDelay: i * 0.16 + 's' }">{{ g }}</code>
        </li>
      </ul>
    </section>
  </div>
  <p v-if="c >= 2" class="tag j-rise">Same language. Different powers. <span class="j-hl">In the browser you're a guest in a sandbox; on the server you own the machine.</span></p>
</template>

<style scoped>
.swap { display: grid; grid-template-columns: 1fr calc(var(--u) * 70) 1fr; gap: calc(var(--u) * 20); align-items: center; }
.panel { min-height: calc(var(--u) * 250); }
h3 { margin: 0 0 calc(var(--u) * 16); }
ul { list-style: none; padding: 0; margin: 0; display: grid; gap: calc(var(--u) * 12); }
li { min-height: calc(var(--u) * 46); }
li code { font-size: calc(var(--u) * 32); padding: calc(var(--u) * 4) calc(var(--u) * 14); display: inline-block; }
.away { animation: j-drop-away 0.75s ease-in forwards; }
.mid { text-align: center; font-size: calc(var(--u) * 40); color: var(--line); transition: color 0.3s; }
.mid.on { color: var(--js); animation: j-blink 0.6s steps(1) 3; }
.server { border-color: var(--line); transition: border-color 0.4s, background 0.4s; }
.server.lit { border-color: var(--node-bright); background: var(--panel-2); }
.server li code { color: var(--node-bright); }
.tag { margin-top: calc(var(--u) * 22); font-size: calc(var(--u) * 30); font-weight: 800; max-width: calc(var(--u) * 900); }
</style>
