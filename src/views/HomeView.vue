<template>
  <div>
    <h1>Nightflix Movies</h1>

    <p v-if="query" class="hint">
      Search results for: <strong>{{ query }}</strong>
    </p>

    <p v-if="loading">Loading movies...</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <MovieList
      v-else
      :movies="filteredMovies"
      :favouriteIds="favouriteIds"
      :loading="favLoading"
      showFavourite
      @toggle-favourite="toggleFavourite"
    />
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import MovieList from '../components/MovieList.vue'
import { getMovies, getUser, addFavourite, removeFavourite } from '../services/api'

const route = useRoute()
const router = useRouter()

const movies = ref([])
const loading = ref(false)
const error = ref(null)

const username = ref('')
const favouriteIds = ref([])
const favLoading = ref(false)

const query = computed(() => (route.query.q ?? '').toString().trim())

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

async function loadFavourites() {
  username.value = getStoredUsername()
  if (!username.value) return

  const u = await getUser(username.value)
  favouriteIds.value = u.FavouriteMovies || []
}

async function loadMoviesAndFavourites() {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push({ name: 'welcome' })
    return
  }

  try {
    loading.value = true
    error.value = null

    const data = await getMovies()
    movies.value = (Array.isArray(data) ? data : []).map(normalizeMovie)

    // Load favourites after movies (so hearts can render correctly)
    await loadFavourites()
  } catch (e) {
    error.value = e?.message || 'Something went wrong'
  } finally {
    loading.value = false
  }
}

const filteredMovies = computed(() => {
  if (!query.value) return movies.value
  const q = query.value.toLowerCase()

  return movies.value.filter((m) => {
    const inTitle = (m.title || '').toLowerCase().includes(q)
    const inDirector = (m.directorName || '').toLowerCase().includes(q)
    const inGenre = (m.genreName || '').toLowerCase().includes(q)
    return inTitle || inDirector || inGenre
  })
})

async function toggleFavourite(movieId) {
  if (!username.value) {
    error.value = 'No username found. Please log in again.'
    return
  }

  try {
    favLoading.value = true

    if (favouriteIds.value.includes(movieId)) {
      await removeFavourite(username.value, movieId)
    } else {
      await addFavourite(username.value, movieId)
    }

    // refresh favourites from backend (source of truth)
    await loadFavourites()
  } catch (e) {
    error.value = e?.message || 'Failed to update favourites'
  } finally {
    favLoading.value = false
  }
}

onMounted(loadMoviesAndFavourites)
</script>

<style scoped>
.hint {
  margin: 8px 0 16px;
  opacity: 0.85;
}

.error {
  color: #dc2626;
}
</style>
