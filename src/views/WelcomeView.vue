<template>
  <div class="wrap">
    <h1>Welcome to Nightflix</h1>
    <p class="sub">Discover movies. Save favorites. Enjoy your night.</p>

    <div class="actions">
      <RouterLink class="btn primary" to="/login">Login</RouterLink>
      <RouterLink class="btn" to="/signup">Sign up</RouterLink>
    </div>
  </div>
</template>

<script setup>
import { RouterLink } from 'vue-router'
</script>

<style scoped>
.wrap {
  max-width: 640px;
  padding: 24px 0;
}
.sub {
  opacity: 0.8;
  margin: 8px 0 20px;
}
.actions {
  display: flex;
  gap: 12px;
}
.btn {
  display: inline-block;
  padding: 10px 14px;
  border: 1px solid #ffcc00;
  border-radius: 10px;
  text-decoration: none;
  color: ffcc00;
}
.primary {
  font-weight: 600;
}
</style>
