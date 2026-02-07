<template>
  <Navbar />
  <main class="container">
    <router-view />
  </main>
</template>

<script setup>
import Navbar from './components/NavbarView.vue'
</script>

<style>
.container {
  padding: 20px;
}
</style>
