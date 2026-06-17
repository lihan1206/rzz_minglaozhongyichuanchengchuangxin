<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1 class="software-name">名老中医传承创新管理平台</h1>
        <p class="subtitle">系统登录</p>
      </div>
      <form class="login-form" @submit.prevent="handleLogin">
        <div class="form-group">
          <label class="form-label">用户名</label>
          <input 
            type="text" 
            class="form-control" 
            v-model="username" 
            required 
            placeholder="请输入用户名"
            autocomplete="username"
          />
        </div>
        <div class="form-group">
          <label class="form-label">密码</label>
          <input 
            type="password" 
            class="form-control" 
            v-model="password" 
            required 
            placeholder="请输入密码"
            autocomplete="current-password"
          />
        </div>
        <div v-if="errorMessage" class="error-msg">
          {{ errorMessage }}
        </div>
        <button type="submit" class="btn btn-primary login-btn" :disabled="loading">
          {{ loading ? '登录中...' : '登 录' }}
        </button>
      </form>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '../store/auth';

const router = useRouter();
const authStore = useAuthStore();

const username = ref('');
const password = ref('');
const errorMessage = ref('');
const loading = ref(false);

const handleLogin = async () => {
  errorMessage.value = '';
  loading.value = true;
  try {
    await authStore.login(username.value, password.value);
    router.push('/');
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      errorMessage.value = error.response.data.message;
    } else {
      errorMessage.value = '网络错误，请检查服务器连接';
    }
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, var(--color-bg-main) 0%, #E8E4D9 100%);
}

.login-card {
  width: 100%;
  max-width: 420px;
  background: var(--color-bg-card);
  padding: 3rem 2.5rem;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(44, 94, 67, 0.1);
  border: 1px solid rgba(255,255,255,0.8);
}

.login-header {
  text-align: center;
  margin-bottom: 2.5rem;
}

.software-name {
  font-size: 1.6rem;
  color: var(--color-primary);
  font-weight: 600;
  margin-bottom: 0.5rem;
  letter-spacing: 1px;
}

.subtitle {
  color: var(--color-text-muted);
  font-size: 1rem;
}

.login-form {
  display: flex;
  flex-direction: column;
}

.login-btn {
  margin-top: 1.5rem;
  padding: 0.8rem;
  font-size: 1.1rem;
  border-radius: 8px;
}

.error-msg {
  color: var(--color-secondary);
  font-size: 0.9rem;
  margin-top: 0.5rem;
  text-align: center;
}
</style>
