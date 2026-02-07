<template>
  <div class="wrap">
    <h1>Login</h1>

    <form class="form" @submit.prevent="handleLogin">
      <label class="label">
        Username
        <input v-model.trim="username" class="input" required autocomplete="username" />
      </label>

      <label class="label">
        Password
        <input
          v-model="password"
          class="input"
          type="password"
          required
          autocomplete="current-password"
        />
      </label>

      <button class="btn" type="submit" :disabled="loading">
        {{ loading ? 'Logging in...' : 'Login' }}
      </button>

      <p v-if="error" class="error">{{ error }}</p>

      <p class="hint">
        No account?
        <RouterLink to="/signup">Sign up</RouterLink>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter, RouterLink } from 'vue-router'

const router = useRouter()

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const LOGIN_URL = `${API_BASE_URL}/login`

const username = ref('')
const password = ref('')
const loading = ref(false)
const error = ref(null)

async function handleLogin() {
  try {
    loading.value = true
    error.value = null

    const res = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        Username: username.value,
        Password: password.value,
      }),
    })

    if (!res.ok) throw new Error(`Login failed (HTTP ${res.status})`)

    const data = await res.json()

    const token = data.token || data.Token
    const user = data.user || data.User

    if (!token) throw new Error('No token returned from server.')

    localStorage.setItem('token', token)
    if (user) localStorage.setItem('user', JSON.stringify(user))

    // ✅ notify navbar (and any other listeners)
    window.dispatchEvent(new Event('auth-changed'))

    router.push({ name: 'home' })
  } catch (err) {
    error.value = err?.message || 'Something went wrong'
  } finally {
    loading.value = false
  }
}
</script>

<style scoped>
.wrap {
  max-width: 420px;
  padding: 24px 0;
}
.form {
  display: grid;
  gap: 12px;
  margin-top: 12px;
}
.label {
  display: grid;
  gap: 6px;
}
.input {
  padding: 10px;
  border: 1px solid #ffcc00;
  border-radius: 10px;
}
.btn {
  padding: 10px;
  border: 1px solid #ffcc00;
  border-radius: 10px;
  background: none;
  cursor: pointer;
}
.error {
  color: #dc2626;
}
.hint {
  opacity: 0.85;
}
</style>
