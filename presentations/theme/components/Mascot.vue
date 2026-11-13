<script setup lang="ts">
import { mascotUrl } from "../lib/assets";
const props = defineProps<{ pose: string; size?: number; still?: boolean }>();
// Pose names the slides use that map onto a cut-out file.
const FILE: Record<string, string> = { happy: "waving" };
const src = () => mascotUrl(FILE[props.pose] ?? props.pose);
</script>

<template>
  <!-- the outer element hops when the pose changes (the key remounts it); the inner one bobs forever -->
  <span :key="pose" class="j-hop" style="display: inline-block">
    <img
      class="j-mascot"
      :class="{ 'j-bob': !still }"
      :src="src()"
      :style="{ width: `calc(var(--u) * ${size ?? 150})` }"
      alt=""
      draggable="false"
    />
  </span>
</template>
