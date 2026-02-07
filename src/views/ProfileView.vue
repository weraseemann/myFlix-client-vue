<template>
  <div class="profile">
    <div class="wrap">
      <h1 v-if="profile">Welcome to your profile {{ profile.Username }}!</h1>

      <p v-if="loading">Loading profile...</p>
      <p v-else-if="error" class="error">{{ error }}</p>

      <div v-else-if="profile">
        <!-- User info + Edit -->
        <section class="card">
          <h2 class="h2">User info</h2>

          <p><strong>Username:</strong> {{ profile.Username }}</p>

          <div class="form">
            <div>
              <label>Email</label>
              <input v-model.trim="formEmail" type="email" class="input" />
            </div>

            <div>
              <label>Birthday</label>
              <input v-model="formBirthday" type="date" class="input" />
            </div>
          </div>

          <div class="actions">
            <button class="btn" type="button" :disabled="saving" @click="handleUpdate">
              {{ saving ? 'Updating...' : 'Update' }}
            </button>

            <button class="btn btn-danger" type="button" :disabled="deleting" @click="handleDelete">
              {{ deleting ? 'Deleting...' : 'Delete account' }}
            </button>
          </div>

          <p class="hint">
            Current email: <strong>{{ profile.Email }}</strong>
          </p>
        </section>

        <!-- Favourites -->
        <section class="card">
          <h2 class="h2">Favourite movies</h2>

          <p v-if="!favouriteMovies.length">No favourites yet.</p>

          <MovieList
            v-else
            :movies="favouriteMovies"
            :favouriteIds="favouriteIds"
            :loading="favLoading"
            showFavourite
            @toggle-favourite="toggleFavourite"
          />
        </section>
      </div>

      <p v-else class="error">Profile data is missing. Please log in again.</p>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import MovieList from '../components/MovieList.vue'
import {
  getUser,
  getMovies,
  addFavourite,
  removeFavourite,
  updateUser,
  deleteUser,
} from '../services/api'

const router = useRouter()

const loading = ref(false)
const error = ref(null)

const profile = ref(null)
const allMovies = ref([])

const username = ref('')
const favLoading = ref(false)

const saving = ref(false)
const deleting = ref(false)

// form fields for update
const formEmail = ref('')
const formBirthday = ref('')

function getStoredUsername() {
  try {
    const u = JSON.parse(localStorage.getItem('user') || 'null')
    return u?.Username || u?.username || ''
  } catch {
    return ''
  }
}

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

const favouriteIds = computed(() => {
  if (!profile.value) return []
  return profile.value.FavouriteMovies || []
})

const favouriteMovies = computed(() => {
  const favSet = new Set(favouriteIds.value)
  return allMovies.value.filter((m) => favSet.has(m.id))
})

function formatBirthday(iso) {
  return String(iso).slice(0, 10)
}

function syncFormFromProfile() {
  formEmail.value = profile.value?.Email ?? ''
  // date input expects YYYY-MM-DD
  formBirthday.value = profile.value?.Birthday ? formatBirthday(profile.value.Birthday) : ''
}

async function refreshUser() {
  if (!username.value) return
  profile.value = await getUser(username.value)
  syncFormFromProfile()
}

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

    await refreshUser()
  } catch (e) {
    error.value = e?.message || 'Failed to update favourites'
  } finally {
    favLoading.value = false
  }
}

async function handleUpdate() {
  if (!username.value) return

  try {
    saving.value = true
    error.value = null

    // backend expects: Username, Email, Birthday (Password is NOT updated in your PUT route)
    const payload = {
      Username: username.value,
      Email: formEmail.value,
      Birthday: formBirthday.value || undefined,
    }

    const updated = await updateUser(username.value, payload)

    // update UI
    profile.value = updated
    syncFormFromProfile()

    // update stored user (so other views can read correct data)
    try {
      const u = JSON.parse(localStorage.getItem('user') || 'null') || {}
      localStorage.setItem(
        'user',
        JSON.stringify({
          ...u,
          Username: username.value,
          Email: updated.Email,
          Birthday: updated.Birthday,
        }),
      )
    } catch {
      // ignore
    }
  } catch (e) {
    error.value = e?.message || 'Failed to update user'
  } finally {
    saving.value = false
  }
}

async function handleDelete() {
  if (!username.value) return

  const ok = window.confirm('Do you really want to delete your account? This cannot be undone.')
  if (!ok) return

  try {
    deleting.value = true
    error.value = null

    await deleteUser(username.value)

    // cleanup + redirect
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    router.push({ name: 'welcome' })
  } catch (e) {
    error.value = e?.message || 'Failed to delete user'
  } finally {
    deleting.value = false
  }
}

async function loadProfile() {
  const token = localStorage.getItem('token')
  if (!token) {
    router.push({ name: 'welcome' })
    return
  }

  try {
    loading.value = true
    error.value = null

    username.value = getStoredUsername()
    if (!username.value) {
      error.value = 'No user found in local storage. Please log in again.'
      return
    }

    const [u, movies] = await Promise.all([getUser(username.value), getMovies()])

    profile.value = u
    allMovies.value = (Array.isArray(movies) ? movies : []).map(normalizeMovie)

    syncFormFromProfile()
  } catch (e) {
    error.value = e?.message || 'Something went wrong'
  } finally {
    loading.value = false
  }
}

onMounted(loadProfile)
</script>

<style scoped>
.profile {
  display: flex;
  justify-content: center;
  align-items: flex-start;
  min-height: 100vh;
}

.wrap {
  max-width: 980px;
  width: 100%;
}

.error {
  color: #dc2626;
}

.card {
  margin: 14px 0;
}

.h2 {
  margin: 0 0 10px;
  font-size: 18px;
}

.form {
  display: grid;
  gap: 12px;
  margin-top: 12px;
  max-width: 520px;
}

.actions {
  display: flex;
  gap: 10px;
  margin-top: 14px;
  flex-wrap: wrap;
}

.hint {
  margin-top: 10px;
  opacity: 0.85;
}
</style>
