<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";
import Mascot from "../components/Mascot.vue";

// Jessie lives in her own column and reacts to every click.
//   mascot: "thinking|startled|happy"   her pose after 0, 1, 2... clicks (the last one sticks)
//   say:    "Hmm...|Whoa!|Got it."        what she says, same idea
// Without `mascot` (or with "none") the slide gets the whole width.
const props = defineProps<{ mascot?: string; say?: string }>();
const { $clicks } = useSlideContext();

const split = (v?: string) => (v ?? "").split("|").map((s) => s.trim());
const at = (list: string[]) => list[Math.min($clicks.value, list.length - 1)] ?? "";
const pose = computed(() => at(split(props.mascot)));
const line = computed(() => at(split(props.say)));
const solo = computed(() => !pose.value || pose.value === "none");
</script>

<template>
  <div class="slidev-layout jessie j-root" :class="{ solo }">
    <div class="content"><slot /></div>
    <aside v-if="!solo" class="jcol">
      <div v-if="line" :key="line" class="bubble j-pop">{{ line }}</div>
      <Mascot :pose="pose" :size="230" />
    </aside>
  </div>
</template>
