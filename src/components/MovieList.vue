<template>
  <section>
    <p v-if="!movies.length">No movies found.</p>

    <ul v-else class="grid">
      <li v-for="m in movies" :key="m.id" class="card">
        <!-- Poster + Favourite Icon -->
        <div class="posterWrap">
          <RouterLink :to="movieLink(m.title)">
            <img v-if="m.imageURL" class="poster" :src="m.imageURL" :alt="m.title" />
            <div v-else class="posterPlaceholder">No image</div>
          </RouterLink>

          <FavouriteButton
            v-if="showFavourite"
            class="favBtn"
            :isFavourite="favouriteIds.includes(m.id)"
            :disabled="loading"
            @toggle="$emit('toggle-favourite', m.id)"
          />
        </div>

        <!-- Info -->
        <div class="content">
          <RouterLink :to="movieLink(m.title)" class="title">
            {{ m.title }}
          </RouterLink>

          <p class="meta" v-if="m.genreName || m.directorName">
            <span v-if="m.genreName">{{ m.genreName }}</span>
            <span v-if="m.directorName"> • {{ m.directorName }}</span>
          </p>
        </div>
      </li>
    </ul>
  </section>
</template>

<script setup>
import { RouterLink } from 'vue-router'
import FavouriteButton from './FavouriteButton.vue'

defineProps({
  movies: { type: Array, required: true },
  favouriteIds: { type: Array, default: () => [] },
  showFavourite: { type: Boolean, default: false },
  loading: { type: Boolean, default: false },
})

defineEmits(['toggle-favourite'])

function movieLink(title) {
  return `/movie/${encodeURIComponent(title)}`
}
</script>

<style scoped>
.grid {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(260px, 1fr));
  gap: 14px;
}

.card {
  border: 1px solid #ffcc00;
  border-radius: 14px;
  overflow: hidden;
}

.posterWrap {
  position: relative;
}

.poster {
  width: 100%;
  height: 320px;
  object-fit: cover;
}

.posterPlaceholder {
  height: 320px;
  display: grid;
  place-items: center;
  opacity: 0.7;
}

.favBtn {
  position: absolute;
  top: 8px;
  right: 8px;
}

.content {
  padding: 12px;
}

.title {
  text-decoration: none;
  font-weight: 600;
  color: #ffcc00;
}

.meta {
  font-size: 14px;
  opacity: 0.75;
}
</style>
