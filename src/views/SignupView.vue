<template>
  <div class="wrap">
    <h1>Sign up</h1>

    <form class="form" @submit.prevent="handleSignup">
      <label class="label">
        Username
        <input v-model.trim="Username" class="input" required />
      </label>

      <label class="label">
        Password
        <input v-model="Password" class="input" type="password" required />
      </label>

      <label class="label">
        Email
        <input v-model.trim="Email" class="input" type="email" required />
      </label>

      <label class="label">
        Birthday (optional)
        <input v-model="Birthday" class="input" type="date" />
      </label>

      <button class="btn" type="submit" :disabled="loading">
        {{ loading ? 'Creating account...' : 'Create account' }}
      </button>

      <p v-if="success" class="success">{{ success }}</p>
      <p v-if="error" class="error">{{ error }}</p>

      <p class="hint">
        Already have an account?
        <RouterLink to="/login">Login</RouterLink>
      </p>
    </form>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { RouterLink, useRouter } from 'vue-router'

const router = useRouter()

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL
const SIGNUP_URL = `${API_BASE_URL}/users`

const Username = ref('')
const Password = ref('')
const Email = ref('')
const Birthday = ref('')

const loading = ref(false)
const error = ref(null)
const success = ref(null)

async function handleSignup() {
  try {
    loading.value = true
    error.value = null
    success.value = null

    const payload = {
      Username: Username.value,
      Password: Password.value,
      Email: Email.value,
    }
    if (Birthday.value) payload.Birthday = Birthday.value

    const res = await fetch(SIGNUP_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    if (!res.ok) throw new Error(`Signup failed (HTTP ${res.status})`)

    success.value = 'Account created! Redirecting to login...'
    setTimeout(() => router.push({ name: 'login' }), 800)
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
.success {
  color: #16a34a;
}
.hint {
  opacity: 0.85;
}
</style>
