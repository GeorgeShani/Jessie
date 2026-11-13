<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from "vue";

// Types its text out on mount. The not-yet-typed rest stays in the layout (invisible) so lines never re-wrap.
const props = withDefaults(defineProps<{ text: string; speed?: number; delay?: number }>(), { speed: 40, delay: 300 });
const shown = ref(0);
let start = 0;
let timer = 0;

onMounted(() => {
  start = window.setTimeout(() => {
    timer = window.setInterval(() => {
      shown.value++;
      if (shown.value >= props.text.length) clearInterval(timer);
    }, props.speed);
  }, props.delay);
});
onBeforeUnmount(() => {
  clearTimeout(start);
  clearInterval(timer);
});

const typed = computed(() => props.text.slice(0, shown.value));
const rest = computed(() => props.text.slice(shown.value));
const typing = computed(() => shown.value < props.text.length);
</script>

<template>
  <span>{{ typed }}<span v-if="typing" class="j-caret" /><span style="visibility: hidden">{{ rest }}</span></span>
</template>
