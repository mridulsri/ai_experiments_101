<template>
  <button class="ui-btn" :class="[`ui-btn-${variant}`]" :type="type" :disabled="disabled">
    <slot />
  </button>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    type?: "button" | "submit" | "reset";
    variant?: "primary" | "secondary" | "ghost";
    disabled?: boolean;
  }>(),
  {
    type: "button",
    variant: "primary",
    disabled: false
  }
);
</script>