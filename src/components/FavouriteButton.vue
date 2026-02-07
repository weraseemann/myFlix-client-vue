<template>
  <button
    class="heart"
    :class="{ active: isFavourite }"
    :disabled="disabled"
    @click.stop="emitToggle"
    aria-label="Toggle favourite"
  >
    ♥
  </button>
</template>

<script setup>
defineProps({
  isFavourite: { type: Boolean, required: true },
  disabled: { type: Boolean, default: false },
})

const emit = defineEmits(['toggle'])

function emitToggle() {
  emit('toggle')
}
</script>

<style scoped>
.heart {
  border: none;
  background: none;
  cursor: pointer;
  font-size: 22px;
  color: #9ca3af;
  padding: 4px;
}

.heart.active {
  color: #ef4444;
}

.heart:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}
</style>
