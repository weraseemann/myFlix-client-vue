<template>
  <div>
    <RouterLink to="/" class="back">← Back</RouterLink>

    <p v-if="loading">Loading movie...</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <div v-else class="wrap">
      <div class="left">
        <img v-if="movie.imageURL" class="poster" :src="movie.imageURL" :alt="movie.title" />
        <div v-else class="posterPlaceholder">No image</div>
      </div>

      <div class="right">
        <h1 class="title">{{ movie.title }}</h1>

        <p class="meta" v-if="movie.genreName || movie.directorName">
          <span v-if="movie.genreName">{{ movie.genreName }}</span>
          <span v-if="movie.directorName"> • Directed by {{ movie.directorName }}</span>
        </p>

        <FavouriteButton
          :isFavourite="isFavourite"
          :disabled="favLoading || !username"
          @toggle="toggleFavourite"
        />

        <p class="desc">{{ movie.description }}</p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, RouterLink } from 'vue-router'
import FavouriteButton from '../components/FavouriteButton.vue'
import { getMovieByTitle, getUser, addFavourite, removeFavourite } from '../services/api'

const route = useRoute()

const loading = ref(false)
const error = ref(null)

const movie = ref({
  id: '',
  title: '',
  description: '',
  imageURL: '',
  featured: false,
  directorName: '',
  genreName: '',
})

const username = ref('')
const favouriteIds = ref([])
const favLoading = ref(false)

function normalizeMovie(m) {
  return {
    id: m._id,
    title: m.title ?? '',
    description: m.description ?? '',
    imageURL: m.imageURL ?? '',
    featured: !!m.featured,
    directorName: m.director?.name ?? '',
    genreName: m.genre?.name ?? '',
  }
}

function getStoredUsername() {
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    return u?.Username || u?.username || ''
  } catch {
    return ''
  }
}

async function loadUserFavourites() {
  username.value = getStoredUsername()
  if (!username.value) return

  const u = await getUser(username.value)
  favouriteIds.value = u.FavouriteMovies || u.favouriteMovies || []
}

const isFavourite = computed(() => {
  return !!movie.value.id && favouriteIds.value.includes(movie.value.id)
})

async function toggleFavourite() {
  if (!username.value || !movie.value.id) return

  try {
    favLoading.value = true

    if (isFavourite.value) {
      await removeFavourite(username.value, movie.value.id)
    } else {
      await addFavourite(username.value, movie.value.id)
    }

    await loadUserFavourites()
  } catch (e) {
    error.value = e?.message || 'Failed to update favourites'
  } finally {
    favLoading.value = false
  }
}

onMounted(async () => {
  try {
    loading.value = true
    error.value = null

    const titleParam = route.params.title?.toString() || ''
    const data = await getMovieByTitle(titleParam)
    movie.value = normalizeMovie(data)

    await loadUserFavourites()
  } catch (e) {
    error.value = e?.message || 'Something went wrong'
  } finally {
    loading.value = false
  }
})
</script>

<style scoped>
.back {
  display: inline-block;
  margin-bottom: 12px;
  text-decoration: none;
  color: #ffcc00;
  opacity: 0.85;
}

.error {
  color: #dc2626;
}

.wrap {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 18px;
  align-items: start;
  max-width: 980px;
}

.poster {
  width: 100%;
  border-radius: 14px;
  border: 1px solid #ffcc00;
  display: block;
  background: #ffcc00;
}

.posterPlaceholder {
  height: 480px;
  border-radius: 14px;
  border: 1px solid #ffcc00;
  display: grid;
  place-items: center;
  opacity: 0.7;
}

.title {
  margin: 0;
}

.meta {
  margin: 8px 0 14px;
  opacity: 0.75;
}

.desc {
  line-height: 1.5;
}
</style>
