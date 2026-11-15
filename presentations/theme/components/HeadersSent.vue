<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// Click 1: the error. Click 2: what it means.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);
</script>

<template>
  <div class="j-term">
    <div class="j-term-bar"><i /><i /><i /><span>GET /health</span></div>
    <pre class="j-term-body">send(res, 200, { status: "ok" });
send(res, 200, { status: "again" });
<span v-if="c >= 1" class="err j-rise">Error [ERR_HTTP_HEADERS_SENT]: Cannot write headers
after they are sent to the client</span></pre>
  </div>
  <p v-if="c >= 2" class="tag j-rise">The client got <b>200</b>. The server process <span class="j-hl">died</span>. One answer per request.</p>
</template>

<style scoped>
.j-term-body { margin: 0; font-size: calc(var(--u) * 23); line-height: 1.6; padding: calc(var(--u) * 12) calc(var(--u) * 20); white-space: pre-wrap; min-height: calc(var(--u) * 150); }
.err { color: var(--red); display: block; }
.tag { margin: calc(var(--u) * 16) 0 0; font-size: calc(var(--u) * 30); font-weight: 800; }
</style>
