<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// The printed table of matchRoute(method, path). Click 1: the routes. Click 2: the failures.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
const rows = [
  { m: "GET", p: "/health", s: 200, r: "GET /health", bad: false },
  { m: "GET", p: "/books", s: 200, r: "GET /books", bad: false },
  { m: "POST", p: "/books", s: 200, r: "POST /books", bad: false },
  { m: "GET", p: "/export", s: 200, r: "GET /export", bad: false },
  { m: "DELETE", p: "/books", s: 405, r: "", bad: true },
  { m: "POST", p: "/export", s: 405, r: "", bad: true },
  { m: "GET", p: "/nope", s: 404, r: "", bad: true },
];
const shown = computed(() => rows.filter((r) => (r.bad ? c.value >= 2 : c.value >= 1)));
</script>

<template>
  <table class="rt">
    <thead><tr><th>method</th><th>path</th><th>status</th><th>route</th></tr></thead>
    <tbody>
      <tr v-for="r in shown" :key="r.m + r.p" class="j-pop" :class="{ bad: r.bad }">
        <td>{{ r.m }}</td><td>{{ r.p }}</td><td>{{ r.s }}</td><td>{{ r.r }}</td>
      </tr>
    </tbody>
  </table>
  <p v-if="c >= 2" class="tag j-rise">Add the <span class="j-hl">unknown path</span> and the <span class="j-hl">wrong method</span>, not just the happy path.</p>
</template>

<style scoped>
.rt { border-collapse: collapse; width: 100%; font-family: var(--font-code); font-size: calc(var(--u) * 23); margin-top: calc(var(--u) * 6); }
th, td { border: calc(var(--u) * 2) solid var(--line); padding: calc(var(--u) * 5) calc(var(--u) * 14); text-align: left; }
th { background: var(--panel-2); color: var(--cream-dim); font-weight: 700; }
td { background: var(--bg-deep); }
tr.bad td:nth-child(3) { color: var(--red); font-weight: 800; }
.tag { margin: calc(var(--u) * 12) 0 0; font-size: calc(var(--u) * 27); font-weight: 800; }
</style>
