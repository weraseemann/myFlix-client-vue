<template>
  <header class="navbar">
    <!-- Brand -->
    <RouterLink class="brand" to="/">Nightflix</RouterLink>

    <nav class="nav">
      <!-- Search -->
      <form class="search" @submit.prevent="applySearch">
        <input
          v-model.trim="searchQuery"
          class="search-input"
          type="search"
          placeholder="Search movies..."
          aria-label="Search movies"
        />
        <button class="search-btn" type="submit">Search</button>
      </form>

      <!-- Home -->
      <RouterLink to="/" class="link" active-class="active">Home</RouterLink>

      <!-- Auth links -->
      <template v-if="isLoggedIn">
        <RouterLink to="/profile" class="link" active-class="active">Profile</RouterLink>
        <button class="btn btn-logout" type="button" @click="handleLogout">Logout</button>
      </template>

      <template v-else>
        <RouterLink to="/login" class="link" active-class="active">Login</RouterLink>
        <RouterLink to="/signup" class="btn" active-class="active">Sign up</RouterLink>
      </template>
    </nav>
  </header>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'

const router = useRouter()
const route = useRoute()

const searchQuery = ref((route.query.q ?? '').toString())

watch(
  () => route.query.q,
  (q) => {
    searchQuery.value = (q ?? '').toString()
  },
)

// ✅ reactive auth state
const isLoggedIn = ref(!!localStorage.getItem('token'))

function syncAuth() {
  isLoggedIn.value = !!localStorage.getItem('token')
}

onMounted(() => {
  syncAuth()
  window.addEventListener('auth-changed', syncAuth)
})

onBeforeUnmount(() => {
  window.removeEventListener('auth-changed', syncAuth)
})

// also update on route change (nice fallback)
watch(() => route.fullPath, syncAuth)

function applySearch() {
  router.push({
    name: 'home',
    query: searchQuery.value ? { q: searchQuery.value } : {},
  })
}

function handleLogout() {
  localStorage.removeItem('token')
  localStorage.removeItem('user')

  window.dispatchEvent(new Event('auth-changed'))

  router.push({ name: 'welcome' })
}
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #ffcc00;
}

.brand {
  font-weight: 700;
  text-decoration: none;
  color: #ffcc00;
}

.nav {
  display: flex;
  align-items: center;
  gap: 14px;
  padding-right: 40px;
}

.link {
  text-decoration: none;
  color: #ffcc00;
  opacity: 0.85;
}

.active {
  opacity: 1;
  font-weight: 600;
}

.search {
  display: flex;
  gap: 8px;
  align-items: center;
}

.search-input {
  padding: 8px 10px;
  border: 1px solid #ffcc00;
  border-radius: 10px;
  min-width: 180px;
  font-size: 18px;
}

.search-btn {
  padding: 8px 10px;
  border: 1px solid #ffcc00;
  border-radius: 10px;
  background: none;
  cursor: pointer;
}

.btn {
  padding: 8px 10px;
  border: 1px solid #ffcc00;
  border-radius: 10px;
  background: none;
  cursor: pointer;
  text-decoration: none;
  background-color: #2c2c2c;
  color: #ffcc00;
}

.btn-logout {
  color: #ff4400;
}
</style>
