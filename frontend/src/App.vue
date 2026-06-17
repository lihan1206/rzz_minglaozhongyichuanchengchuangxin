<template>
  <div class="app-container" v-if="!isLoginPage">
    <Sidebar />
    <div class="main-content">
      <Navbar />
      <div class="page-container">
        <router-view />
      </div>
    </div>
  </div>
  <div v-else>
    <router-view />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import Sidebar from './components/Sidebar.vue';
import Navbar from './components/Navbar.vue';

const route = useRoute();
const isLoginPage = computed(() => route.name === 'Login');
</script>

<style>
/* Global resets or additions specifically for App layout */
</style>
