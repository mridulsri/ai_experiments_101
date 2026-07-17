<template>
  <article class="ui-card" :class="variantClass">
    <slot />
  </article>
</template>

<script setup lang="ts">
import { computed } from "vue";

const props = withDefaults(
  defineProps<{
    tone?: "default" | "sand" | "mint" | "coral";
  }>(),
  {
    tone: "default"
  }
);

const variantClass = computed(() => {
  if (props.tone === "default") {
    return "";
  }

  return `ui-card-${props.tone}`;
});
</script>
