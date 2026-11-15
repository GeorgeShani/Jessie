<script setup lang="ts">
import { computed, reactive, watch } from "vue";
import { useSlideContext } from "@slidev/client";

// Six myths. Each click flips the next card to the truth; you can also click a card yourself.
const { $clicks } = useSlideContext();
// Pass your own with :cards="[{ myth, truth }, ...]"; without it the session 1 myths are shown.
const props = defineProps<{ cards?: { myth: string; truth: string }[] }>();
const cards = props.cards ?? [
  { myth: "“V8 is Node.”", truth: "Different things. Node contains V8, plus libuv and the APIs." },
  { myth: "“process.argv[0] is my first argument.”", truth: "[0] is the node binary, [1] your script. Yours start at [2]." },
  { myth: "“console.log is fine for errors.”", truth: "Use console.error: stdout and stderr are different pipes." },
  { myth: "“I'll just check document.title.”", truth: "There's no page. No window, no document." },
  { myth: "“I'll commit node_modules and .env, just in case.”", truth: "Never. npm rebuilds one, the other holds secrets. Commit .env.example." },
  { myth: "“npm start Nino passes Nino to my script.”", truth: "npm swallows it. Use the double dash: npm start -- Nino." },
];
const flipped = reactive(cards.map(() => false));
watch(
  () => $clicks.value,
  (c) => cards.forEach((_, i) => (flipped[i] = c > i)),
  { immediate: true },
);
const hint = computed(() => ($clicks.value === 0 ? "Click to flip the myths →" : ""));
</script>

<template>
  <div>
    <div class="cards">
      <button v-for="(card, i) in cards" :key="i" class="card" :class="{ flipped: flipped[i] }" @click="flipped[i] = !flipped[i]">
        <span class="face front j-panel">
          <small class="j-kicker">myth</small>
          <span class="t">{{ card.myth }}</span>
        </span>
        <span class="face back j-panel">
          <small class="j-kicker green">truth</small>
          <span class="t">{{ card.truth }}</span>
        </span>
      </button>
    </div>
    <p class="hint j-dim">{{ hint }}</p>
  </div>
</template>

<style scoped>
.cards { display: grid; grid-template-columns: 1fr 1fr; gap: calc(var(--u) * 14); perspective: 1400px; }
.card { position: relative; height: calc(var(--u) * 138); border: 0; background: none; padding: 0; cursor: pointer; transform-style: preserve-3d; transition: transform 0.7s var(--ease-pop); text-align: left; color: var(--cream); font: inherit; }
.card.flipped { transform: rotateY(180deg); }
.face { position: absolute; inset: 0; backface-visibility: hidden; display: grid; align-content: center; gap: calc(var(--u) * 4); padding-block: calc(var(--u) * 8); }
.face.back { transform: rotateY(180deg); background: #1b4a35; border-color: var(--node-bright); }
.t { font-size: calc(var(--u) * 22); font-weight: 800; line-height: 1.25; }
.j-kicker.green { color: var(--js); }
.hint { margin: calc(var(--u) * 8) 0 0; font-size: calc(var(--u) * 26); min-height: calc(var(--u) * 30); }
</style>
