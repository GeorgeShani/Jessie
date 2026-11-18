<script setup lang="ts">
import { computed } from "vue";
import { useSlideContext } from "@slidev/client";

// A real token (signed with a throwaway secret), one part per click: header, payload, signature.
const { $clicks } = useSlideContext();
const c = computed(() => $clicks.value);

const parts = [
  {
    name: "header",
    token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9",
    decoded: '{"alg":"HS256","typ":"JWT"}',
    says: "which algorithm signed it",
  },
  {
    name: "payload",
    token: "eyJpYXQiOjE3NjUzOTY4MDAsImV4cCI6MTc2NTQwMDQwMCwic3ViIjoiMSJ9",
    decoded: '{"iat":1765396800,"exp":1765400400,"sub":"1"}',
    says: "the claims: who (sub), when it was issued (iat), when it dies (exp). Anyone can read this.",
  },
  {
    name: "signature",
    token: "37elpLVvK6Z9AWSew4KTbDexb3NDgL8E54IueWqwvvY",
    decoded: "HMAC-SHA256( header.payload, secret )",
    says: "made with the secret. Only the server can produce it, so only the server can check it.",
  },
];
</script>

<template>
  <div class="ja">
    <div v-for="(p, i) in parts" :key="p.name" class="row" :class="[p.name, { on: c > i }]">
      <div class="lab">{{ p.name }}</div>
      <code class="tok">{{ p.token }}</code>
      <div v-if="c > i" class="dec j-pop">
        <code>{{ p.decoded }}</code>
        <span>{{ p.says }}</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.ja { display: grid; gap: calc(var(--u) * 12); margin-top: calc(var(--u) * 8); }
.row { background: var(--panel); border-left: calc(var(--u) * 6) solid var(--line); padding: calc(var(--u) * 10) calc(var(--u) * 16); }
.lab { font-family: var(--font-pixel); font-size: calc(var(--u) * 20); color: var(--cream-dim); }
.tok { display: block; font-size: calc(var(--u) * 20); word-break: break-all; font-weight: 700; margin: calc(var(--u) * 2) 0; }
.header { --c: var(--red); }
.payload { --c: var(--js); }
.signature { --c: var(--node-bright); }
.row .tok { color: var(--c); }
.row.on { border-left-color: var(--c); }
.dec { margin-top: calc(var(--u) * 6); display: grid; gap: calc(var(--u) * 4); }
.dec code { font-size: calc(var(--u) * 20); color: var(--cream); }
.dec span { font-size: calc(var(--u) * 21); color: var(--cream-dim); }
</style>
