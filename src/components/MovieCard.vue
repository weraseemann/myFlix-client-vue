<!-- src/components/MovieCard.vue -->
<template>
  <article class="card">
    <h3>{{ movie.title }}</h3>
    <p v-if="movie.director?.name"><b>Director:</b> {{ movie.director.name }}</p>
    <p v-if="movie.genre?.name"><b>Genre:</b> {{ movie.genre.name }}</p>

    <button @click="$emit('toggle-favourite', movie._id)">
      {{ isFavourite ? 'Remove favourite' : 'Add favourite' }}
    </button>
  </article>
</template>

<script setup>
defineProps({
  movie: { type: Object, required: true },
  isFavourite: { type: Boolean, default: false },
})
defineEmits(['toggle-favourite'])
</script>

<style scoped>
.card {
  border: 1px solid #ffcc00;
  padding: 12px;
  border-radius: 10px;
}
button {
  margin-top: 10px;
}
</style>
