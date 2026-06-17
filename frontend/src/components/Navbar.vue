<template>
  <header class="navbar">
    <div class="navbar-left">
      <!-- Breadcrumbs or toggle can go here -->
    </div>
    <div class="navbar-right">
      <span class="user-greeting" v-if="authStore.user">
        欢迎, {{ authStore.user.realName }} ({{ authStore.user.role === 'admin' ? '管理员' : '传承人' }})
      </span>
      <button class="btn btn-secondary logout-btn" @click="handleLogout">
        退出登录
      </button>
    </div>
  </header>
</template>

<script setup>
import { useAuthStore } from '../store/auth';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const router = useRouter();

const handleLogout = () => {
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.navbar {
  height: 64px;
  background-color: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 2rem;
  box-shadow: 0 1px 4px rgba(0,0,0,0.02);
}

.navbar-right {
  display: flex;
  align-items: center;
  gap: 1.5rem;
}

.user-greeting {
  font-weight: 500;
  color: var(--color-text-main);
}

.logout-btn {
  padding: 0.4rem 1rem;
  font-size: 0.85rem;
}
</style>
