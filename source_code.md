<!doctype html>
<html lang="en">

<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>名老中医传承创新管理平台</title>
</head>

<body>
  <div id="app"></div>
  <script type="module" src="/src/main.js"></script>
</body>

</html>




import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// https://vite.dev/config/
export default defineConfig({
  plugins: [vue()],
})




import { createApp } from 'vue';
import { createPinia } from 'pinia';
import App from './App.vue';
import router from './router';
import './style.css';

const app = createApp(App);
const pinia = createPinia();

app.use(pinia);
app.use(router);

app.mount('#app');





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


import { createRouter, createWebHistory } from 'vue-router';
import { useAuthStore } from '../store/auth';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('../views/Login.vue'),
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    name: 'Dashboard',
    component: () => import('../views/Dashboard.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/doctors',
    name: 'Doctors',
    component: () => import('../views/Doctors.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/cases',
    name: 'MedicalCases',
    component: () => import('../views/MedicalCases.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/prescriptions',
    name: 'Prescriptions',
    component: () => import('../views/Prescriptions.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/thoughts',
    name: 'Thoughts',
    component: () => import('../views/Thoughts.vue'),
    meta: { requiresAuth: true }
  },
  {
    path: '/analytics',
    name: 'Analytics',
    component: () => import('../views/Analytics.vue'),
    meta: { requiresAuth: true }
  }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

router.beforeEach((to, from, next) => {
  const authStore = useAuthStore();
  const isAuthenticated = authStore.isAuthenticated;

  if (to.meta.requiresAuth && !isAuthenticated) {
    next({ name: 'Login' });
  } else if (to.name === 'Login' && isAuthenticated) {
    next({ name: 'Dashboard' });
  } else {
    next();
  }
});

export default router;





import { defineStore } from 'pinia';
import api from '../api';

export const useAuthStore = defineStore('auth', {
  state: () => ({
    user: JSON.parse(localStorage.getItem('tcm_user')) || null,
    token: localStorage.getItem('tcm_token') || null,
  }),
  getters: {
    isAuthenticated: (state) => !!state.token,
    isAdmin: (state) => state.user && state.user.role === 'admin',
  },
  actions: {
    async login(username, password) {
      try {
        const response = await api.post('/auth/login', { username, password });
        const { token, user } = response.data;
        
        this.token = token;
        this.user = user;
        
        localStorage.setItem('tcm_token', token);
        localStorage.setItem('tcm_user', JSON.stringify(user));
        
        return true;
      } catch (error) {
        console.error('Login failed', error);
        throw error;
      }
    },
    logout() {
      this.token = null;
      this.user = null;
      localStorage.removeItem('tcm_token');
      localStorage.removeItem('tcm_user');
    }
  }
});




import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000,
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('tcm_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response && error.response.status === 401) {
      // Clear local storage and redirect to login
      localStorage.removeItem('tcm_token');
      localStorage.removeItem('tcm_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;



:root {
  /* Theme Colors */
  --color-primary: #2C5E43; /* 墨绿 */
  --color-primary-light: #43805D;
  --color-secondary: #C04851; /* 朱砂红 */
  --color-bg-main: #FAF7F0; /* 宣纸黄/象牙白 */
  --color-bg-card: #FFFFFF;
  --color-text-main: #2B2B2B; /* 水墨黑 */
  --color-text-muted: #666666;
  --color-border: #E0DCD3;
  --color-hover: #F2EFE8;
  
  /* Typography */
  --font-family-base: "Inter", "HarmonyOS Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif;
  
  /* Shadows & Transitions */
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.04);
  --shadow-md: 0 4px 16px rgba(44, 94, 67, 0.08);
  --transition-fast: 0.2s ease;
  --transition-normal: 0.3s ease;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: var(--font-family-base);
  background-color: var(--color-bg-main);
  color: var(--color-text-main);
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

/* Layout Utilities */
.app-container {
  display: flex;
  min-height: 100vh;
}

.main-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.page-container {
  padding: 2rem;
  overflow-y: auto;
  height: calc(100vh - 64px); /* assuming navbar is 64px */
}

/* Cards */
.card {
  background: var(--color-bg-card);
  border-radius: 12px;
  box-shadow: var(--shadow-sm);
  padding: 1.5rem;
  border: 1px solid var(--color-border);
  transition: box-shadow var(--transition-normal), transform var(--transition-normal);
}

.card:hover {
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  margin-bottom: 1rem;
  color: var(--color-primary);
  border-bottom: 2px solid var(--color-hover);
  padding-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

/* Buttons */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0.5rem 1.25rem;
  border-radius: 6px;
  font-weight: 500;
  cursor: pointer;
  transition: all var(--transition-fast);
  border: none;
  font-size: 0.95rem;
  gap: 0.5rem;
}

.btn-primary {
  background-color: var(--color-primary);
  color: white;
}

.btn-primary:hover {
  background-color: var(--color-primary-light);
}

.btn-secondary {
  background-color: transparent;
  color: var(--color-primary);
  border: 1px solid var(--color-primary);
}

.btn-secondary:hover {
  background-color: var(--color-primary);
  color: white;
}

.btn-danger {
  background-color: transparent;
  color: var(--color-secondary);
  border: 1px solid var(--color-secondary);
}

.btn-danger:hover {
  background-color: var(--color-secondary);
  color: white;
}

/* Forms */
.form-group {
  margin-bottom: 1.25rem;
}

.form-label {
  display: block;
  font-weight: 500;
  margin-bottom: 0.5rem;
  color: var(--color-text-main);
}

.form-control {
  width: 100%;
  padding: 0.6rem 1rem;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  font-family: inherit;
  font-size: 0.95rem;
  transition: border-color var(--transition-fast), box-shadow var(--transition-fast);
  background-color: #FAFAFA;
}

.form-control:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px rgba(44, 94, 67, 0.1);
  background-color: #FFFFFF;
}

/* Tables */
.table-responsive {
  overflow-x: auto;
}

.table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
  text-align: left;
}

.table th {
  background-color: var(--color-hover);
  color: var(--color-text-muted);
  font-weight: 600;
  padding: 1rem;
  border-bottom: 2px solid var(--color-border);
}

.table td {
  padding: 1rem;
  border-bottom: 1px solid var(--color-border);
  vertical-align: middle;
}

.table tbody tr {
  transition: background-color var(--transition-fast);
}

.table tbody tr:hover {
  background-color: var(--color-hover);
}

/* Tags & Badges */
.badge {
  display: inline-block;
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.85rem;
  font-weight: 500;
  background-color: var(--color-hover);
  color: var(--color-text-main);
}

.badge-primary {
  background-color: rgba(44, 94, 67, 0.1);
  color: var(--color-primary);
}

/* Utils */
.flex { display: flex; }
.flex-col { display: flex; flex-direction: column; }
.items-center { align-items: center; }
.justify-between { justify-content: space-between; }
.justify-center { justify-content: center; }
.gap-2 { gap: 0.5rem; }
.gap-4 { gap: 1rem; }
.gap-6 { gap: 1.5rem; }
.mt-4 { margin-top: 1rem; }
.mb-4 { margin-bottom: 1rem; }
.mb-6 { margin-bottom: 1.5rem; }
.text-center { text-align: center; }
.text-muted { color: var(--color-text-muted); }
.text-xl { font-size: 1.5rem; }
.text-2xl { font-size: 2rem; }
.font-bold { font-weight: bold; }

/* Grid */
.grid { display: grid; }
.grid-cols-2 { grid-template-columns: repeat(2, 1fr); }
.grid-cols-3 { grid-template-columns: repeat(3, 1fr); }
.grid-cols-4 { grid-template-columns: repeat(4, 1fr); }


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




<template>
  <aside class="sidebar">
    <div class="sidebar-header">
      <h2 class="logo-title">名老中医传承创新管理平台</h2>
    </div>
    <nav class="sidebar-nav">
      <router-link to="/" class="nav-item">
        <span class="icon">📊</span> 控制台
      </router-link>
      <router-link to="/doctors" class="nav-item">
        <span class="icon">👨‍⚕️</span> 名医档案
      </router-link>
      <router-link to="/cases" class="nav-item">
        <span class="icon">📖</span> 医案管理
      </router-link>
      <router-link to="/prescriptions" class="nav-item">
        <span class="icon">🌿</span> 经验处方
      </router-link>
      <router-link to="/thoughts" class="nav-item">
        <span class="icon">💡</span> 学术思想
      </router-link>
      <router-link to="/analytics" class="nav-item">
        <span class="icon">📈</span> 智能分析
      </router-link>
    </nav>
  </aside>
</template>

<script setup>
</script>

<style scoped>
.sidebar {
  width: 260px;
  background-color: var(--color-primary);
  color: white;
  display: flex;
  flex-direction: column;
  transition: width 0.3s ease;
  box-shadow: 2px 0 8px rgba(0,0,0,0.1);
  z-index: 10;
}

.sidebar-header {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
}

.logo-title {
  font-size: 1.25rem;
  font-weight: 600;
  letter-spacing: 1px;
}

.sidebar-nav {
  padding: 1.5rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.nav-item {
  display: flex;
  align-items: center;
  padding: 0.8rem 1.5rem;
  color: rgba(255, 255, 255, 0.8);
  text-decoration: none;
  font-size: 1rem;
  transition: all 0.2s ease;
  border-left: 4px solid transparent;
}

.nav-item .icon {
  margin-right: 12px;
  font-size: 1.2rem;
  filter: grayscale(1) brightness(2); /* removing emoji color slightly to blend better if svg not used yet */
}

.nav-item:hover, .nav-item.router-link-active {
  background-color: rgba(255, 255, 255, 0.1);
  color: white;
  border-left-color: var(--color-secondary);
}
</style>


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




<template>
  <div class="dashboard">
    <h2 class="page-title">系统控制台</h2>
    
    <div v-if="loading" class="loading-state">
      数据加载中...
    </div>
    <div v-else class="stats-grid">
      <div class="stat-card">
        <div class="stat-icon" style="background-color: rgba(44, 94, 67, 0.1); color: var(--color-primary);">👨‍⚕️</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.doctors }}</div>
          <div class="stat-label">收录名老中医</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background-color: rgba(192, 72, 81, 0.1); color: var(--color-secondary);">📖</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.cases }}</div>
          <div class="stat-label">结构化医案</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background-color: rgba(220, 155, 60, 0.1); color: #DC9B3C;">🌿</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.prescriptions }}</div>
          <div class="stat-label">经典经验处方</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background-color: rgba(85, 115, 185, 0.1); color: #5573B9;">💡</div>
        <div class="stat-info">
          <div class="stat-value">{{ stats.thoughts }}</div>
          <div class="stat-label">学术思想文献</div>
        </div>
      </div>
    </div>

    <div v-if="!loading" class="dashboard-details mt-6">
      <div class="card">
        <h3 class="card-title">名医医案收录排名 (Top 10)</h3>
        <div class="table-responsive mt-4">
          <table class="table">
            <thead>
              <tr>
                <th>排名</th>
                <th>名老中医</th>
                <th>医案数量</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(item, index) in distribution" :key="index">
                <td>{{ index + 1 }}</td>
                <td class="font-bold">{{ item.name }}</td>
                <td>
                  <span class="badge badge-primary">{{ item.case_count }} 份</span>
                </td>
              </tr>
              <tr v-if="distribution.length === 0">
                <td colspan="3" class="text-center text-muted">暂无数据</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const loading = ref(true);
const stats = ref({ doctors: 0, cases: 0, prescriptions: 0, thoughts: 0 });
const distribution = ref([]);

const fetchStats = async () => {
  try {
    const { data } = await api.get('/analytics/stats');
    stats.value = data.totals;
    distribution.value = data.distribution;
  } catch (error) {
    console.error('Failed to fetch stats', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  fetchStats();
});
</script>

<style scoped>
.page-title {
  margin-bottom: 2rem;
  color: var(--color-text-main);
}

.loading-state {
  padding: 3rem;
  text-align: center;
  color: var(--color-text-muted);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
}

.stat-card {
  background: var(--color-bg-card);
  border-radius: 12px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--color-border);
  transition: transform var(--transition-normal), box-shadow var(--transition-normal);
}

.stat-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-md);
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.75rem;
  filter: grayscale(1);
}

.stat-value {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--color-text-main);
  line-height: 1.2;
}

.stat-label {
  color: var(--color-text-muted);
  font-size: 0.9rem;
  margin-top: 0.25rem;
}
</style>



<template>
  <div class="doctors-page">
    <div class="flex justify-between items-center mb-6">
      <h2 class="page-title" style="margin-bottom: 0;">名医档案库</h2>
      <button class="btn btn-primary" @click="openCreateModal" v-if="authStore.isAdmin">
        <span>+ 新增名医</span>
      </button>
    </div>

    <div class="card mb-6">
      <div class="flex gap-4">
        <div style="flex: 1;">
          <input 
            type="text" 
            class="form-control" 
            v-model="searchQuery" 
            placeholder="搜索姓名、流派或擅长领域..."
            @keyup.enter="fetchDoctors"
          />
        </div>
        <button class="btn btn-secondary" @click="fetchDoctors">查询</button>
      </div>
    </div>

    <div v-if="loading" class="text-center text-muted mt-6">数据加载中...</div>
    
    <div v-else class="grid grid-cols-3 gap-6">
      <div v-for="doc in doctors" :key="doc.id" class="card doc-card">
        <div class="doc-header">
          <div class="doc-avatar">
            {{ doc.name.charAt(0) }}
          </div>
          <div class="doc-title-info">
            <h3 class="doc-name">{{ doc.name }}</h3>
            <span class="badge badge-primary">{{ doc.title }}</span>
          </div>
        </div>
        <div class="doc-body mt-4">
          <p v-if="doc.school"><strong>医学流派：</strong>{{ doc.school }}</p>
          <p><strong>擅长：</strong>{{ doc.specialty || '暂无数据' }}</p>
          <p><strong>传承弟子：</strong>{{ doc.disciples || '暂无记录' }}</p>
        </div>
        <div class="doc-footer mt-4" v-if="authStore.isAdmin">
          <button class="btn btn-secondary btn-sm" @click="openEditModal(doc)">编辑</button>
          <button class="btn btn-danger btn-sm ml-2" @click="deleteDoctor(doc.id)" style="margin-left: 0.5rem;">删除</button>
        </div>
      </div>
      <div v-if="doctors.length === 0" class="col-span-3 text-center text-muted mt-6" style="grid-column: span 3;">
        暂无符合条件的名医档案
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" v-if="showModal">
      <div class="modal-content card">
        <h3 class="card-title">{{ isEditing ? '编辑名医档案' : '新增名医档案' }}</h3>
        <form @submit.prevent="saveDoctor" class="mt-4">
          <div class="form-group">
            <label class="form-label">姓名 *</label>
            <input type="text" class="form-control" v-model="formData.name" required />
          </div>
          <div class="form-group">
            <label class="form-label">学术职称 *</label>
            <input type="text" class="form-control" v-model="formData.title" required placeholder="如：国医大师、主任医师" />
          </div>
          <div class="form-group">
            <label class="form-label">医学流派</label>
            <input type="text" class="form-control" v-model="formData.school" />
          </div>
          <div class="form-group">
            <label class="form-label">擅长领域</label>
            <textarea class="form-control" v-model="formData.specialty" rows="2"></textarea>
          </div>
          <div class="form-group">
            <label class="form-label">传承弟子</label>
            <input type="text" class="form-control" v-model="formData.disciples" />
          </div>
          <div class="form-group">
            <label class="form-label">生平简介</label>
            <textarea class="form-control" v-model="formData.biography" rows="4"></textarea>
          </div>
          <div class="flex justify-between mt-6">
            <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
            <button type="submit" class="btn btn-primary">保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import { useAuthStore } from '../store/auth';

const authStore = useAuthStore();
const doctors = ref([]);
const loading = ref(true);
const searchQuery = ref('');

const showModal = ref(false);
const isEditing = ref(false);
const formData = ref({});

const fetchDoctors = async () => {
  loading.value = true;
  try {
    const { data } = await api.get(`/doctors?query=${searchQuery.value}`);
    doctors.value = data;
  } catch (error) {
    console.error('Error fetching doctors:', error);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  isEditing.value = false;
  formData.value = { name: '', title: '', school: '', specialty: '', disciples: '', biography: '' };
  showModal.value = true;
};

const openEditModal = (doc) => {
  isEditing.value = true;
  formData.value = { ...doc };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

const saveDoctor = async () => {
  try {
    if (isEditing.value) {
      await api.put(`/doctors/${formData.value.id}`, formData.value);
    } else {
      await api.post('/doctors', formData.value);
    }
    closeModal();
    fetchDoctors();
  } catch (error) {
    alert('保存失败: ' + (error.response?.data?.message || error.message));
  }
};

const deleteDoctor = async (id) => {
  if (confirm('确定要删除此名老中医档案及其相关的医案与学术文献吗？此操作不可恢复。')) {
    try {
      await api.delete(`/doctors/${id}`);
      fetchDoctors();
    } catch (error) {
      alert('删除失败: ' + (error.response?.data?.message || error.message));
    }
  }
};

onMounted(() => {
  fetchDoctors();
});
</script>

<style scoped>
.page-title {
  color: var(--color-text-main);
}

.doc-card {
  display: flex;
  flex-direction: column;
}

.doc-header {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.doc-avatar {
  width: 50px;
  height: 50px;
  border-radius: 50%;
  background-color: var(--color-primary);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.5rem;
  font-weight: bold;
}

.doc-name {
  font-size: 1.25rem;
  margin-bottom: 0.25rem;
}

.doc-body p {
  font-size: 0.95rem;
  margin-bottom: 0.5rem;
  color: var(--color-text-muted);
}

.doc-body strong {
  color: var(--color-text-main);
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  width: 100%;
  max-width: 600px;
  max-height: 90vh;
  overflow-y: auto;
}
</style>


<template>
  <div class="cases-page">
    <div class="flex justify-between items-center mb-6">
      <h2 class="page-title" style="margin-bottom: 0;">结构化医案库</h2>
      <button class="btn btn-primary" @click="openCreateModal">
        <span>+ 录入医案</span>
      </button>
    </div>

    <div class="card mb-6">
      <div class="flex gap-4">
        <div style="flex: 1;">
          <input 
            type="text" 
            class="form-control" 
            v-model="searchQuery" 
            placeholder="搜索病案号、主诉、中医/西医诊断..."
            @keyup.enter="fetchCases"
          />
        </div>
        <button class="btn btn-secondary" @click="fetchCases">查询</button>
      </div>
    </div>

    <div v-if="loading" class="text-center text-muted mt-6">数据加载中...</div>

    <div v-else class="card">
      <div class="table-responsive">
        <table class="table">
          <thead>
            <tr>
              <th>病案号</th>
              <th>患者信息</th>
              <th>主诉</th>
              <th>中医诊断</th>
              <th>名老中医</th>
              <th>录入时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="c in cases" :key="c.id">
              <td><strong>{{ c.case_number }}</strong></td>
              <td>{{ c.patient_gender || '-' }} / {{ c.patient_age ? c.patient_age + '岁' : '-' }}</td>
              <td>
                <div style="max-width: 250px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;" :title="c.chief_complaint">
                  {{ c.chief_complaint }}
                </div>
              </td>
              <td>{{ c.diagnosis_tcm || '-' }}</td>
              <td>{{ c.doctor_name }}</td>
              <td class="text-muted" style="font-size: 0.9rem;">{{ new Date(c.created_at).toLocaleDateString() }}</td>
              <td>
                <button class="btn btn-secondary btn-sm" style="padding: 0.3rem 0.6rem; font-size: 0.85rem;" @click="openEditModal(c.id)">查看/编辑</button>
                <button class="btn btn-danger btn-sm ml-2" style="padding: 0.3rem 0.6rem; font-size: 0.85rem; margin-left: 0.5rem;" @click="deleteCase(c.id)" v-if="authStore.isAdmin || authStore.user.realName === c.creator_name">删除</button>
              </td>
            </tr>
            <tr v-if="cases.length === 0">
              <td colspan="7" class="text-center text-muted">暂无医案记录</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Modal for Create/Edit -->
    <div class="modal-overlay" v-if="showModal">
      <div class="modal-content card modal-lg">
        <h3 class="card-title">{{ isEditing ? '查看/编辑医案' : '录入新医案' }}</h3>
        <form @submit.prevent="saveCase" class="mt-4">
          <div class="grid grid-cols-3 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">所属名老中医 *</label>
              <select class="form-control" v-model="formData.doctorId" required>
                <option v-for="d in doctorsList" :key="d.id" :value="d.id">{{ d.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">病案号 (选填)</label>
              <input type="text" class="form-control" v-model="formData.caseNumber" placeholder="系统自动生成" />
            </div>
          </div>
          
          <h4 class="section-subtitle">患者基础信息</h4>
          <div class="grid grid-cols-3 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">性别</label>
              <select class="form-control" v-model="formData.patientGender">
                <option value="男">男</option>
                <option value="女">女</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">年龄</label>
              <input type="number" class="form-control" v-model="formData.patientAge" />
            </div>
            <div class="form-group">
              <label class="form-label">职业</label>
              <input type="text" class="form-control" v-model="formData.patientOccupation" />
            </div>
          </div>

          <h4 class="section-subtitle">诊疗核心信息</h4>
          <div class="form-group">
            <label class="form-label">主诉 *</label>
            <textarea class="form-control" v-model="formData.chiefComplaint" rows="2" required></textarea>
          </div>
          
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">望诊 (面色、舌体等)</label>
              <textarea class="form-control" v-model="formData.diagnosticInspect" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">闻诊 (声音、气味)</label>
              <textarea class="form-control" v-model="formData.diagnosticListen" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">问诊 (寒热、二便等)</label>
              <textarea class="form-control" v-model="formData.diagnosticInquire" rows="2"></textarea>
            </div>
            <div class="form-group">
              <label class="form-label">切诊 (脉象等)</label>
              <textarea class="form-control" v-model="formData.diagnosticPalpate" rows="2"></textarea>
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">辨证分析与病机</label>
            <textarea class="form-control" v-model="formData.syndromeDifferentiation" rows="3"></textarea>
          </div>

          <div class="grid grid-cols-3 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">中医诊断</label>
              <input type="text" class="form-control" v-model="formData.diagnosisTcm" />
            </div>
            <div class="form-group">
              <label class="form-label">西医诊断</label>
              <input type="text" class="form-control" v-model="formData.diagnosisWestern" />
            </div>
            <div class="form-group">
              <label class="form-label">方剂名称</label>
              <input type="text" class="form-control" v-model="formData.prescriptionName" />
            </div>
          </div>

          <div class="form-group">
            <label class="form-label">治法治则</label>
            <textarea class="form-control" v-model="formData.therapeuticPrinciple" rows="2"></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">处方用药 (JSON数组或文本格式)</label>
            <textarea class="form-control" v-model="formData.prescriptionHerbs" rows="3" placeholder="例如: 黄芪20g, 白术15g..."></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">煎服法与医嘱</label>
            <textarea class="form-control" v-model="formData.usageMethod" rows="2"></textarea>
          </div>

          <div class="form-group">
            <label class="form-label">传承人批注 / 跟诊心得</label>
            <textarea class="form-control" v-model="formData.appreciation" rows="3" placeholder="填写对名老中医用药精妙之处的理解"></textarea>
          </div>

          <div class="flex justify-between mt-6">
            <button type="button" class="btn btn-secondary" @click="closeModal">取消返回</button>
            <button type="submit" class="btn btn-primary">保存医案</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import { useAuthStore } from '../store/auth';

const authStore = useAuthStore();
const cases = ref([]);
const doctorsList = ref([]);
const loading = ref(true);
const searchQuery = ref('');

const showModal = ref(false);
const isEditing = ref(false);
const formData = ref({});

const fetchCases = async () => {
  loading.value = true;
  try {
    const { data } = await api.get(`/cases?query=${searchQuery.value}`);
    cases.value = data;
  } catch (error) {
    console.error('Error fetching medical cases:', error);
  } finally {
    loading.value = false;
  }
};

const fetchDoctorsList = async () => {
  try {
    const { data } = await api.get('/doctors');
    doctorsList.value = data;
  } catch (error) {
    console.error('Error fetching doctors list', error);
  }
};

const openCreateModal = () => {
  isEditing.value = false;
  formData.value = { 
    doctorId: doctorsList.value.length > 0 ? doctorsList.value[0].id : null,
    patientGender: '男'
  };
  showModal.value = true;
};

const openEditModal = async (id) => {
  try {
    const { data } = await api.get(`/cases/${id}`);
    isEditing.value = true;
    formData.value = {
      id: data.id,
      doctorId: data.doctor_id,
      caseNumber: data.case_number,
      patientGender: data.patient_gender,
      patientAge: data.patient_age,
      patientOccupation: data.patient_occupation,
      chiefComplaint: data.chief_complaint,
      diagnosticInspect: data.diagnostic_inspect,
      diagnosticListen: data.diagnostic_listen,
      diagnosticInquire: data.diagnostic_inquire,
      diagnosticPalpate: data.diagnostic_palpate,
      syndromeDifferentiation: data.syndrome_differentiation,
      diagnosisTcm: data.diagnosis_tcm,
      diagnosisWestern: data.diagnosis_western,
      therapeuticPrinciple: data.therapeutic_principle,
      prescriptionName: data.prescription_name,
      prescriptionHerbs: data.prescription_herbs,
      usageMethod: data.usage_method,
      appreciation: data.appreciation
    };
    showModal.value = true;
  } catch (error) {
    alert('获取医案详情失败');
  }
};

const closeModal = () => {
  showModal.value = false;
};

const saveCase = async () => {
  try {
    if (isEditing.value) {
      await api.put(`/cases/${formData.value.id}`, formData.value);
    } else {
      await api.post('/cases', formData.value);
    }
    closeModal();
    fetchCases();
  } catch (error) {
    alert('保存医案失败: ' + (error.response?.data?.message || error.message));
  }
};

const deleteCase = async (id) => {
  if (confirm('确定要删除此医案记录吗？此操作不可恢复。')) {
    try {
      await api.delete(`/cases/${id}`);
      fetchCases();
    } catch (error) {
      alert('删除失败: ' + (error.response?.data?.message || error.message));
    }
  }
};

onMounted(() => {
  fetchCases();
  fetchDoctorsList();
});
</script>

<style scoped>
.page-title {
  color: var(--color-text-main);
}
.section-subtitle {
  color: var(--color-primary);
  border-left: 3px solid var(--color-primary);
  padding-left: 8px;
  margin: 1.5rem 0 1rem 0;
  font-size: 1.1rem;
}
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
  padding: 2rem;
}
.modal-content.modal-lg {
  width: 100%;
  max-width: 900px;
  max-height: 90vh;
  overflow-y: auto;
}
</style>





<template>
  <div class="prescriptions-page">
    <div class="flex justify-between items-center mb-6">
      <h2 class="page-title" style="margin-bottom: 0;">经典经验处方库</h2>
      <button class="btn btn-primary" @click="openCreateModal">
        <span>+ 新增处方</span>
      </button>
    </div>

    <div class="card mb-6">
      <div class="flex gap-4">
        <div style="flex: 1;">
          <input 
            type="text" 
            class="form-control" 
            v-model="searchQuery" 
            placeholder="搜索处方名称、药材组成、主治功效..."
            @keyup.enter="fetchPrescriptions"
          />
        </div>
        <div style="width: 200px;">
          <select class="form-control" v-model="filterCategory" @change="fetchPrescriptions">
            <option value="">全部分类</option>
            <option value="解表剂">解表剂</option>
            <option value="清热剂">清热剂</option>
            <option value="补益剂">补益剂</option>
            <option value="理气剂">理气剂</option>
            <option value="活血祛瘀剂">活血祛瘀剂</option>
            <option value="祛痰剂">祛痰剂</option>
            <option value="其他">其他</option>
          </select>
        </div>
        <button class="btn btn-secondary" @click="fetchPrescriptions">查询</button>
      </div>
    </div>

    <div v-if="loading" class="text-center text-muted mt-6">数据加载中...</div>

    <div v-else class="grid grid-cols-2 gap-6">
      <div v-for="rx in prescriptions" :key="rx.id" class="card prescription-card">
        <div class="rx-header flex justify-between items-center border-b pb-4 mb-4">
          <div>
            <h3 class="rx-name">{{ rx.name }}</h3>
            <span class="text-muted text-sm">{{ rx.source || '经验方' }}</span>
          </div>
          <span class="badge badge-primary">{{ rx.category || '未分类' }}</span>
        </div>
        
        <div class="rx-body flex-1">
          <div class="mb-4">
            <h4 class="section-title">药物组成</h4>
            <p class="rx-text">{{ rx.composition }}</p>
          </div>
          <div class="mb-4" v-if="rx.indications">
            <h4 class="section-title">主治证候</h4>
            <p class="rx-text">{{ rx.indications }}</p>
          </div>
          <div class="mb-4" v-if="rx.compatibility_analysis">
            <h4 class="section-title">配伍解析 (君臣佐使)</h4>
            <p class="rx-text">{{ rx.compatibility_analysis }}</p>
          </div>
        </div>

        <div class="rx-footer mt-4 flex justify-end gap-2 border-t pt-4">
          <button class="btn btn-secondary btn-sm" @click="openEditModal(rx)">编辑</button>
          <button class="btn btn-danger btn-sm" @click="deletePrescription(rx.id)" v-if="authStore.isAdmin">删除</button>
        </div>
      </div>
      
      <div v-if="prescriptions.length === 0" class="col-span-2 text-center text-muted mt-6" style="grid-column: span 2;">
        暂无符合条件的处方数据
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" v-if="showModal">
      <div class="modal-content card">
        <h3 class="card-title">{{ isEditing ? '编辑处方' : '新增处方' }}</h3>
        <form @submit.prevent="savePrescription" class="mt-4">
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">方剂名称 *</label>
              <input type="text" class="form-control" v-model="formData.name" required />
            </div>
            <div class="form-group">
              <label class="form-label">经典来源</label>
              <input type="text" class="form-control" v-model="formData.source" placeholder="如：《伤寒论》、自拟经验方" />
            </div>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">功效分类</label>
            <select class="form-control" v-model="formData.category">
              <option value="解表剂">解表剂</option>
              <option value="清热剂">清热剂</option>
              <option value="补益剂">补益剂</option>
              <option value="理气剂">理气剂</option>
              <option value="活血祛瘀剂">活血祛瘀剂</option>
              <option value="祛痰剂">祛痰剂</option>
              <option value="其他">其他</option>
            </select>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">药物组成及剂量 *</label>
            <textarea class="form-control" v-model="formData.composition" rows="3" required placeholder="如：黄芪15g, 党参9g..."></textarea>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">主治证候</label>
            <textarea class="form-control" v-model="formData.indications" rows="2"></textarea>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">配伍解析 (君臣佐使)</label>
            <textarea class="form-control" v-model="formData.compatibilityAnalysis" rows="3"></textarea>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">煎服法与注意事项</label>
            <textarea class="form-control" v-model="formData.usageInstructions" rows="2"></textarea>
          </div>

          <div class="flex justify-between mt-6">
            <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
            <button type="submit" class="btn btn-primary">保存处方</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import { useAuthStore } from '../store/auth';

const authStore = useAuthStore();
const prescriptions = ref([]);
const loading = ref(true);
const searchQuery = ref('');
const filterCategory = ref('');

const showModal = ref(false);
const isEditing = ref(false);
const formData = ref({});

const fetchPrescriptions = async () => {
  loading.value = true;
  try {
    const { data } = await api.get(`/prescriptions?query=${searchQuery.value}&category=${filterCategory.value}`);
    prescriptions.value = data;
  } catch (error) {
    console.error('Error fetching prescriptions:', error);
  } finally {
    loading.value = false;
  }
};

const openCreateModal = () => {
  isEditing.value = false;
  formData.value = { name: '', source: '', category: '补益剂', composition: '', indications: '', compatibilityAnalysis: '', usageInstructions: '' };
  showModal.value = true;
};

const openEditModal = (rx) => {
  isEditing.value = true;
  formData.value = {
    id: rx.id,
    name: rx.name,
    source: rx.source,
    category: rx.category,
    composition: rx.composition,
    indications: rx.indications,
    compatibilityAnalysis: rx.compatibility_analysis,
    usageInstructions: rx.usage_instructions
  };
  showModal.value = true;
};

const closeModal = () => {
  showModal.value = false;
};

const savePrescription = async () => {
  try {
    if (isEditing.value) {
      await api.put(`/prescriptions/${formData.value.id}`, formData.value);
    } else {
      await api.post('/prescriptions', formData.value);
    }
    closeModal();
    fetchPrescriptions();
  } catch (error) {
    alert('保存处方失败: ' + (error.response?.data?.message || error.message));
  }
};

const deletePrescription = async (id) => {
  if (confirm('确定要删除到处方记录吗？此操作不可恢复。')) {
    try {
      await api.delete(`/prescriptions/${id}`);
      fetchPrescriptions();
    } catch (error) {
      alert('删除失败: ' + (error.response?.data?.message || error.message));
    }
  }
};

onMounted(() => {
  fetchPrescriptions();
});
</script>

<style scoped>
.prescription-card {
  display: flex;
  flex-direction: column;
}

.rx-name {
  font-size: 1.35rem;
  color: var(--color-primary);
  margin-bottom: 0.25rem;
}

.text-sm {
  font-size: 0.85rem;
}

.border-b {
  border-bottom: 1px solid var(--color-border);
}

.border-t {
  border-top: 1px solid var(--color-border);
}

.pb-4 {
  padding-bottom: 1rem;
}

.pt-4 {
  padding-top: 1rem;
}

.section-title {
  font-size: 1rem;
  color: var(--color-text-main);
  margin-bottom: 0.5rem;
  border-left: 3px solid var(--color-secondary);
  padding-left: 8px;
}

.rx-text {
  font-size: 0.95rem;
  color: var(--color-text-muted);
  line-height: 1.6;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  width: 100%;
  max-width: 700px;
  max-height: 90vh;
  overflow-y: auto;
}

.btn-sm {
  padding: 0.3rem 0.8rem;
  font-size: 0.85rem;
}
</style>




<template>
  <div class="thoughts-page">
    <div class="flex justify-between items-center mb-6">
      <h2 class="page-title" style="margin-bottom: 0;">学术思想精粹</h2>
      <button class="btn btn-primary" @click="openCreateModal">
        <span>+ 发布新文献</span>
      </button>
    </div>

    <div class="card mb-6">
      <div class="flex gap-4">
        <div style="flex: 1;">
          <input 
            type="text" 
            class="form-control" 
            v-model="searchQuery" 
            placeholder="搜索文章标题、内容关键词或标签..."
            @keyup.enter="fetchThoughts"
          />
        </div>
        <div style="width: 200px;">
          <select class="form-control" v-model="filterCategory" @change="fetchThoughts">
            <option value="">全部分类</option>
            <option value="临证心得">临证心得</option>
            <option value="学术论文">学术论文</option>
            <option value="经典释义">经典释义</option>
            <option value="讲堂实录">讲堂实录</option>
          </select>
        </div>
        <button class="btn btn-secondary" @click="fetchThoughts">查询</button>
      </div>
    </div>

    <div v-if="loading" class="text-center text-muted mt-6">数据加载中...</div>

    <div v-else class="grid grid-cols-1 gap-6">
      <div v-for="thought in thoughts" :key="thought.id" class="card thought-card">
        <div class="thought-header">
          <h3 class="thought-title">{{ thought.title }}</h3>
          <div class="thought-meta mt-2 text-sm text-muted flex gap-4">
            <span><span class="icon">👨‍⚕️</span> {{ thought.doctor_name }}</span>
            <span><span class="icon">📚</span> {{ thought.category || '未分类' }}</span>
            <span><span class="icon">📅</span> {{ new Date(thought.created_at).toLocaleDateString() }}</span>
            <span v-if="thought.creator_name"><span class="icon">✍️</span> {{ thought.creator_name }}整理</span>
          </div>
        </div>
        <div class="thought-body mt-4">
          <p class="thought-content">{{ thought.content }}</p>
        </div>
        <div class="thought-footer mt-4 flex justify-between items-center border-t pt-4">
          <div class="tags">
            <span class="badge badge-primary mr-2" v-for="(tag, index) in parseTags(thought.tags)" :key="index">
              # {{ tag }}
            </span>
          </div>
          <div class="actions flex gap-2">
            <button class="btn btn-secondary btn-sm" @click="openEditModal(thought.id)">编辑</button>
            <button class="btn btn-danger btn-sm" @click="deleteThought(thought.id)" v-if="authStore.isAdmin || authStore.user.realName === thought.creator_name">删除</button>
          </div>
        </div>
      </div>
      
      <div v-if="thoughts.length === 0" class="text-center text-muted mt-6">
        暂无符合条件的学术文献
      </div>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" v-if="showModal">
      <div class="modal-content card modal-lg">
        <h3 class="card-title">{{ isEditing ? '编辑学术文献' : '发布学术文献' }}</h3>
        <form @submit.prevent="saveThought" class="mt-4">
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="form-group">
              <label class="form-label">所属名老中医 *</label>
              <select class="form-control" v-model="formData.doctorId" required>
                <option v-for="d in doctorsList" :key="d.id" :value="d.id">{{ d.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">文章分类</label>
              <select class="form-control" v-model="formData.category">
                <option value="临证心得">临证心得</option>
                <option value="学术论文">学术论文</option>
                <option value="经典释义">经典释义</option>
                <option value="讲堂实录">讲堂实录</option>
              </select>
            </div>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">文章标题 *</label>
            <input type="text" class="form-control" v-model="formData.title" required />
          </div>
          <div class="form-group mb-4">
            <label class="form-label">文章内容 *</label>
            <textarea class="form-control" v-model="formData.content" rows="10" required></textarea>
          </div>
          <div class="form-group mb-4">
            <label class="form-label">关键字标签 (多个标签请用逗号分隔)</label>
            <input type="text" class="form-control" v-model="formData.tags" placeholder="如：脾胃学说,五脏相关" />
          </div>

          <div class="flex justify-between mt-6">
            <button type="button" class="btn btn-secondary" @click="closeModal">取消</button>
            <button type="submit" class="btn btn-primary">发布保存</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';
import { useAuthStore } from '../store/auth';

const authStore = useAuthStore();
const thoughts = ref([]);
const doctorsList = ref([]);
const loading = ref(true);
const searchQuery = ref('');
const filterCategory = ref('');

const showModal = ref(false);
const isEditing = ref(false);
const formData = ref({});

const parseTags = (tagStr) => {
  if (!tagStr) return [];
  return tagStr.split(/[,，]/).map(t => t.trim()).filter(Boolean);
};

const fetchThoughts = async () => {
  loading.value = true;
  try {
    const { data } = await api.get(`/thoughts?query=${searchQuery.value}&category=${filterCategory.value}`);
    thoughts.value = data;
  } catch (error) {
    console.error('Error fetching thoughts:', error);
  } finally {
    loading.value = false;
  }
};

const fetchDoctorsList = async () => {
  try {
    const { data } = await api.get('/doctors');
    doctorsList.value = data;
  } catch (error) {
    console.error('Error fetching doctors list', error);
  }
};

const openCreateModal = () => {
  isEditing.value = false;
  formData.value = { 
    doctorId: doctorsList.value.length > 0 ? doctorsList.value[0].id : null,
    title: '', 
    category: '临证心得', 
    content: '', 
    tags: '' 
  };
  showModal.value = true;
};

const openEditModal = async (id) => {
  try {
    const { data } = await api.get(`/thoughts/${id}`);
    isEditing.value = true;
    formData.value = {
      id: data.id,
      doctorId: data.doctor_id,
      title: data.title,
      category: data.category,
      content: data.content,
      tags: data.tags
    };
    showModal.value = true;
  } catch (error) {
    alert('获取文献详情失败');
  }
};

const closeModal = () => {
  showModal.value = false;
};

const saveThought = async () => {
  try {
    if (isEditing.value) {
      await api.put(`/thoughts/${formData.value.id}`, formData.value);
    } else {
      await api.post('/thoughts', formData.value);
    }
    closeModal();
    fetchThoughts();
  } catch (error) {
    alert('保存文献失败: ' + (error.response?.data?.message || error.message));
  }
};

const deleteThought = async (id) => {
  if (confirm('确定要删除这篇学术文献吗？此操作不可恢复。')) {
    try {
      await api.delete(`/thoughts/${id}`);
      fetchThoughts();
    } catch (error) {
      alert('删除失败: ' + (error.response?.data?.message || error.message));
    }
  }
};

onMounted(() => {
  fetchThoughts();
  fetchDoctorsList();
});
</script>

<style scoped>
.thought-card {
  display: flex;
  flex-direction: column;
}

.thought-title {
  font-size: 1.4rem;
  color: var(--color-primary);
}

.thought-content {
  color: var(--color-text-main);
  line-height: 1.8;
  white-space: pre-wrap;
  font-size: 1rem;
  display: -webkit-box;
  -webkit-line-clamp: 4;
  -webkit-box-orient: vertical;
  overflow: hidden;
  text-overflow: ellipsis;
}

.border-t {
  border-top: 1px solid var(--color-border);
}

.pt-4 {
  padding-top: 1rem;
}

.mr-2 {
  margin-right: 0.5rem;
}

.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.4);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
  padding: 2rem;
}

.modal-content.modal-lg {
  width: 100%;
  max-width: 800px;
  max-height: 90vh;
  overflow-y: auto;
}

.btn-sm {
  padding: 0.3rem 0.8rem;
  font-size: 0.85rem;
}
</style>



<template>
  <div class="analytics-page">
    <div class="mb-6">
      <h2 class="page-title">智能分析与推荐</h2>
      <p class="text-muted mt-2">基于海量名老中医医案数据，提供智能方药推荐与用药规律分析。</p>
    </div>

    <!-- Smart Recommendation Section -->
    <div class="card mb-6">
      <h3 class="card-title">
        <span class="icon" style="font-size: 1.2rem; filter: grayscale(1);">🔍</span> 
        智能辨证与推荐
      </h3>
      <div class="flex gap-4 mt-4">
        <div style="flex: 1;">
          <input 
            type="text" 
            class="form-control" 
            v-model="symptomsQuery" 
            placeholder="请输入患者主诉或核心症状，例如：发热 咳嗽 气喘..."
            @keyup.enter="fetchRecommendations"
          />
        </div>
        <button class="btn btn-primary" @click="fetchRecommendations" :disabled="recommending">
          {{ recommending ? '分析中...' : '智能推荐' }}
        </button>
      </div>

      <div class="recommendations-results mt-6" v-if="recommendations.length > 0">
        <h4 class="section-subtitle mb-4">推荐参考医案 (匹配度从高到低)</h4>
        <div class="table-responsive">
          <table class="table">
            <thead>
              <tr>
                <th>匹配度分数</th>
                <th>关联医案号</th>
                <th>名老中医</th>
                <th>中医诊断</th>
                <th>治法方剂</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="rec in recommendations" :key="rec.id">
                <td><span class="badge badge-primary">Score: {{ rec.score }}</span></td>
                <td><strong>{{ rec.case_number }}</strong></td>
                <td>{{ rec.doctor_name }}</td>
                <td>{{ rec.diagnosis_tcm || '-' }}</td>
                <td>
                  <div>{{ rec.therapeutic_principle || '-' }}</div>
                  <div class="text-muted mt-1" v-if="rec.prescription_name">方剂: {{ rec.prescription_name }}</div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
      <div v-else-if="searched && recommendations.length === 0" class="text-center text-muted mt-6 pb-4">
        未找到匹配度较高的相关医案，请尝试调整输入的症状关键词。
      </div>
    </div>

    <!-- Analytics Section -->
    <div class="card">
      <div class="flex justify-between items-center mb-4">
        <h3 class="card-title" style="margin-bottom: 0;">
          <span class="icon" style="font-size: 1.2rem; filter: grayscale(1);">📈</span>
          高频用药规律分析
        </h3>
        <button class="btn btn-secondary btn-sm" @click="fetchFrequencies" :disabled="analyzing">
          {{ analyzing ? '加载中...' : '刷新数据' }}
        </button>
      </div>
      
      <div v-if="frequencies.length > 0" class="mt-4">
        <div class="chart-container">
          <div 
            v-for="(item, index) in frequencies" 
            :key="index"
            class="bar-row"
          >
            <div class="bar-label">{{ item.name }}</div>
            <div class="bar-track">
              <div class="bar-fill" :style="{ width: getPercentage(item.value) + '%' }"></div>
            </div>
            <div class="bar-value">{{ item.value }} 次</div>
          </div>
        </div>
      </div>
      <div v-else class="text-center text-muted mt-6 pb-4">
        正在计算或暂无用药数据
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import api from '../api';

const symptomsQuery = ref('');
const recommendations = ref([]);
const frequencies = ref([]);
const recommending = ref(false);
const analyzing = ref(false);
const searched = ref(false);

const fetchRecommendations = async () => {
  if (!symptomsQuery.value.trim()) return;
  recommending.value = true;
  searched.value = true;
  try {
    const { data } = await api.get(`/analytics/recommend?symptoms=${encodeURIComponent(symptomsQuery.value)}`);
    recommendations.value = data;
  } catch (error) {
    console.error('Failed to fetch recommendations:', error);
  } finally {
    recommending.value = false;
  }
};

const fetchFrequencies = async () => {
  analyzing.value = true;
  try {
    const { data } = await api.get('/analytics/herb-frequency');
    frequencies.value = data;
  } catch (error) {
    console.error('Failed to fetch frequencies:', error);
  } finally {
    analyzing.value = false;
  }
};

const getPercentage = (val) => {
  if (frequencies.value.length === 0) return 0;
  const max = frequencies.value[0].value;
  return (val / max) * 100;
};

onMounted(() => {
  fetchFrequencies();
});
</script>

<style scoped>
.page-title {
  color: var(--color-text-main);
  margin-bottom: 0;
}

.section-subtitle {
  color: var(--color-primary);
  font-size: 1.1rem;
}

.chart-container {
  display: flex;
  flex-direction: column;
  gap: 12px;
  max-width: 800px;
}

.bar-row {
  display: flex;
  align-items: center;
  gap: 16px;
}

.bar-label {
  width: 80px;
  text-align: right;
  font-weight: 500;
  color: var(--color-text-main);
}

.bar-track {
  flex: 1;
  background-color: var(--color-hover);
  height: 24px;
  border-radius: 4px;
  overflow: hidden;
}

.bar-fill {
  height: 100%;
  background-color: var(--color-primary-light);
  border-radius: 4px;
  transition: width 0.5s ease;
}

.bar-value {
  width: 60px;
  color: var(--color-text-muted);
  font-size: 0.9rem;
}

.btn-sm {
  padding: 0.3rem 0.8rem;
  font-size: 0.85rem;
}
</style>


const express = require('express');
const cors = require('cors');
const authRouter = require('./routes/auth');
const doctorsRouter = require('./routes/doctors');
const casesRouter = require('./routes/cases');
const prescriptionsRouter = require('./routes/prescriptions');
const thoughtsRouter = require('./routes/thoughts');
const analyticsRouter = require('./routes/analytics');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/auth', authRouter);
app.use('/api/doctors', doctorsRouter);
app.use('/api/cases', casesRouter);
app.use('/api/prescriptions', prescriptionsRouter);
app.use('/api/thoughts', thoughtsRouter);
app.use('/api/analytics', analyticsRouter);

// Global Error Handling
app.use((err, req, res, next) => {
  res.status(500).json({
    message: 'An unexpected database or server error occurred',
    error: process.env.NODE_ENV === 'production' ? {} : err.message
  });
});

app.listen(PORT, () => {
  // Listen on all network interfaces
});


const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || 'root',
  database: process.env.DB_DATABASE || 'tcm_inheritance',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;



const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.JWT_SECRET || 'your_jwt_secret_key';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Authentication required' });
  }

  jwt.verify(token, SECRET_KEY, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
    req.user = user;
    next();
  });
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Access denied: Administrator privileges required' });
  }
  next();
}

module.exports = {
  authenticateToken,
  requireAdmin,
  SECRET_KEY
};



const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const { authenticateToken, requireAdmin, SECRET_KEY } = require('../middleware/auth');

router.post('/register', async (req, res) => {
  const { username, password, realName } = req.body;

  if (!username || !password || !realName) {
    return res.status(400).json({ message: 'Missing required registration parameters' });
  }

  try {
    const [existing] = await pool.execute('SELECT id FROM users WHERE username = ?', [username]);
    if (existing.length > 0) {
      return res.status(409).json({ message: 'Username is already taken' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      'INSERT INTO users (username, password, real_name, role) VALUES (?, ?, ?, ?)',
      [username, hashedPassword, realName, 'inheritor']
    );

    res.status(201).json({ id: result.insertId, username, realName, message: 'Registration successful' });
  } catch (error) {
    res.status(500).json({ message: 'Server error during registration', error: error.message });
  }
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({ message: 'Please provide both username and password' });
  }

  try {
    const [users] = await pool.execute('SELECT * FROM users WHERE username = ?', [username]);
    if (users.length === 0) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const user = users[0];
    const match = await bcrypt.compare(password, user.password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, username: user.username, role: user.role, realName: user.real_name },
      SECRET_KEY,
      { expiresIn: '24h' }
    );

    res.json({
      token,
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        realName: user.real_name
      }
    });
  } catch (error) {
    res.status(500).json({ message: 'Server error during login', error: error.message });
  }
});

router.get('/me', authenticateToken, async (req, res) => {
  try {
    const [users] = await pool.execute(
      'SELECT id, username, real_name, role, created_at FROM users WHERE id = ?',
      [req.user.id]
    );
    if (users.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(users[0]);
  } catch (error) {
    res.status(500).json({ message: 'Server error retrieving profile', error: error.message });
  }
});

router.get('/users', authenticateToken, requireAdmin, async (req, res) => {
  try {
    const [users] = await pool.execute('SELECT id, username, real_name, role, created_at FROM users');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: 'Server error listing users', error: error.message });
  }
});

router.put('/users/:id/role', authenticateToken, requireAdmin, async (req, res) => {
  const { role } = req.body;
  const { id } = req.params;

  if (!role || !['admin', 'inheritor'].includes(role)) {
    return res.status(400).json({ message: 'Invalid role specified' });
  }

  try {
    await pool.execute('UPDATE users SET role = ? WHERE id = ?', [role, id]);
    res.json({ message: 'User role updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error updating user role', error: error.message });
  }
});

router.delete('/users/:id', authenticateToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  if (parseInt(id) === req.user.id) {
    return res.status(400).json({ message: 'Cannot delete your own account' });
  }

  try {
    await pool.execute('DELETE FROM users WHERE id = ?', [id]);
    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error deleting user', error: error.message });
  }
});

module.exports = router;





const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { query } = req.query;
  try {
    let sql = 'SELECT * FROM doctors';
    let params = [];

    if (query) {
      sql += ' WHERE name LIKE ? OR school LIKE ? OR specialty LIKE ?';
      const wildcard = `%${query}%`;
      params = [wildcard, wildcard, wildcard];
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving doctor records', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [docs] = await pool.execute('SELECT * FROM doctors WHERE id = ?', [id]);
    if (docs.length === 0) {
      return res.status(404).json({ message: 'Doctor record not found' });
    }

    const [cases] = await pool.execute(
      'SELECT id, case_number, patient_gender, patient_age, diagnosis_tcm, chief_complaint, created_at FROM medical_cases WHERE doctor_id = ? ORDER BY id DESC',
      [id]
    );

    const [thoughts] = await pool.execute(
      'SELECT id, title, category, created_at FROM thoughts WHERE doctor_id = ? ORDER BY id DESC',
      [id]
    );

    res.json({
      ...docs[0],
      cases,
      thoughts
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving doctor detail', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { name, title, school, specialty, disciples, biography, avatar } = req.body;

  if (!name || !title) {
    return res.status(400).json({ message: 'Name and professional title are required' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO doctors (name, title, school, specialty, disciples, biography, avatar) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, title, school || null, specialty || null, disciples || null, biography || null, avatar || null]
    );

    res.status(201).json({ id: result.insertId, name, message: 'Doctor record created successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error creating doctor record', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, title, school, specialty, disciples, biography, avatar } = req.body;

  if (!name || !title) {
    return res.status(400).json({ message: 'Name and professional title are required' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM doctors WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Doctor record not found' });
    }

    await pool.execute(
      'UPDATE doctors SET name = ?, title = ?, school = ?, specialty = ?, disciples = ?, biography = ?, avatar = ? WHERE id = ?',
      [name, title, school || null, specialty || null, disciples || null, biography || null, avatar || null, id]
    );

    res.json({ message: 'Doctor record updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating doctor record', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM doctors WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Doctor record not found' });
    }

    await pool.execute('DELETE FROM doctors WHERE id = ?', [id]);
    res.json({ message: 'Doctor record deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting doctor record', error: error.message });
  }
});

module.exports = router;





const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { doctorId, diagnosisTcm, query } = req.query;
  try {
    let sql = `
      SELECT c.id, c.case_number, c.patient_gender, c.patient_age, 
             c.diagnosis_tcm, c.diagnosis_western, c.chief_complaint, 
             c.created_at, d.name as doctor_name, u.real_name as creator_name
      FROM medical_cases c
      JOIN doctors d ON c.doctor_id = d.id
      LEFT JOIN users u ON c.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (doctorId) {
      sql += ' AND c.doctor_id = ?';
      params.push(doctorId);
    }

    if (diagnosisTcm) {
      sql += ' AND c.diagnosis_tcm LIKE ?';
      params.push(`%${diagnosisTcm}%`);
    }

    if (query) {
      sql += ' AND (c.case_number LIKE ? OR c.chief_complaint LIKE ? OR c.diagnosis_tcm LIKE ? OR c.diagnosis_western LIKE ?)';
      const wildcard = `%${query}%`;
      params.push(wildcard, wildcard, wildcard, wildcard);
    }

    sql += ' ORDER BY c.id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving medical cases', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT c.*, d.name as doctor_name, d.title as doctor_title, d.school as doctor_school, u.real_name as creator_name
      FROM medical_cases c
      JOIN doctors d ON c.doctor_id = d.id
      LEFT JOIN users u ON c.created_by = u.id
      WHERE c.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Medical case not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving medical case details', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const {
    doctorId,
    caseNumber,
    patientGender,
    patientAge,
    patientOccupation,
    chiefComplaint,
    diagnosticInspect,
    diagnosticListen,
    diagnosticInquire,
    diagnosticPalpate,
    syndromeDifferentiation,
    diagnosisTcm,
    diagnosisWestern,
    therapeuticPrinciple,
    prescriptionName,
    prescriptionHerbs,
    usageMethod,
    followUpRecords,
    appreciation
  } = req.body;

  if (!doctorId || !chiefComplaint) {
    return res.status(400).json({ message: 'Doctor ID and chief complaint are required parameters' });
  }

  const generatedCaseNo = caseNumber || `MC-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

  try {
    const [result] = await pool.execute(
      `INSERT INTO medical_cases (
        doctor_id, case_number, patient_gender, patient_age, patient_occupation, 
        chief_complaint, diagnostic_inspect, diagnostic_listen, diagnostic_inquire, 
        diagnostic_palpate, syndrome_differentiation, diagnosis_tcm, diagnosis_western, 
        therapeutic_principle, prescription_name, prescription_herbs, usage_method, 
        follow_up_records, appreciation, created_by
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        doctorId,
        generatedCaseNo,
        patientGender || null,
        patientAge || null,
        patientOccupation || null,
        chiefComplaint,
        diagnosticInspect || null,
        diagnosticListen || null,
        diagnosticInquire || null,
        diagnosticPalpate || null,
        syndromeDifferentiation || null,
        diagnosisTcm || null,
        diagnosisWestern || null,
        therapeuticPrinciple || null,
        prescriptionName || null,
        prescriptionHerbs || null,
        usageMethod || null,
        followUpRecords || null,
        appreciation || null,
        req.user.id
      ]
    );

    res.status(201).json({ id: result.insertId, caseNumber: generatedCaseNo, message: 'Medical case registered successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error registering medical case', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const {
    doctorId,
    caseNumber,
    patientGender,
    patientAge,
    patientOccupation,
    chiefComplaint,
    diagnosticInspect,
    diagnosticListen,
    diagnosticInquire,
    diagnosticPalpate,
    syndromeDifferentiation,
    diagnosisTcm,
    diagnosisWestern,
    therapeuticPrinciple,
    prescriptionName,
    prescriptionHerbs,
    usageMethod,
    followUpRecords,
    appreciation
  } = req.body;

  if (!doctorId || !chiefComplaint) {
    return res.status(400).json({ message: 'Doctor ID and chief complaint are required parameters' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM medical_cases WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Medical case not found' });
    }

    await pool.execute(
      `UPDATE medical_cases SET 
        doctor_id = ?, case_number = ?, patient_gender = ?, patient_age = ?, 
        patient_occupation = ?, chief_complaint = ?, diagnostic_inspect = ?, 
        diagnostic_listen = ?, diagnostic_inquire = ?, diagnostic_palpate = ?, 
        syndrome_differentiation = ?, diagnosis_tcm = ?, diagnosis_western = ?, 
        therapeutic_principle = ?, prescription_name = ?, prescription_herbs = ?, 
        usage_method = ?, follow_up_records = ?, appreciation = ? 
      WHERE id = ?`,
      [
        doctorId,
        caseNumber,
        patientGender || null,
        patientAge || null,
        patientOccupation || null,
        chiefComplaint,
        diagnosticInspect || null,
        diagnosticListen || null,
        diagnosticInquire || null,
        diagnosticPalpate || null,
        syndromeDifferentiation || null,
        diagnosisTcm || null,
        diagnosisWestern || null,
        therapeuticPrinciple || null,
        prescriptionName || null,
        prescriptionHerbs || null,
        usageMethod || null,
        followUpRecords || null,
        appreciation || null,
        id
      ]
    );

    res.json({ message: 'Medical case updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating medical case details', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM medical_cases WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Medical case not found' });
    }

    await pool.execute('DELETE FROM medical_cases WHERE id = ?', [id]);
    res.json({ message: 'Medical case deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting medical case record', error: error.message });
  }
});

module.exports = router;



const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { query, category } = req.query;
  try {
    let sql = 'SELECT * FROM prescriptions WHERE 1=1';
    const params = [];

    if (category) {
      sql += ' AND category = ?';
      params.push(category);
    }

    if (query) {
      sql += ' AND (name LIKE ? OR composition LIKE ? OR indications LIKE ? OR source LIKE ?)';
      const wildcard = `%${query}%`;
      params.push(wildcard, wildcard, wildcard, wildcard);
    }

    sql += ' ORDER BY id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving prescriptions list', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute('SELECT * FROM prescriptions WHERE id = ?', [id]);
    if (rows.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }
    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving prescription details', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const {
    name,
    source,
    category,
    composition,
    indications,
    compatibilityAnalysis,
    usageInstructions
  } = req.body;

  if (!name || !composition) {
    return res.status(400).json({ message: 'Prescription name and composition are required parameters' });
  }

  try {
    const [result] = await pool.execute(
      `INSERT INTO prescriptions (
        name, source, category, composition, indications, compatibility_analysis, usage_instructions
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        source || null,
        category || null,
        composition,
        indications || null,
        compatibilityAnalysis || null,
        usageInstructions || null
      ]
    );

    res.status(201).json({ id: result.insertId, name, message: 'Prescription cataloged successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error cataloging prescription', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const {
    name,
    source,
    category,
    composition,
    indications,
    compatibilityAnalysis,
    usageInstructions
  } = req.body;

  if (!name || !composition) {
    return res.status(400).json({ message: 'Prescription name and composition are required parameters' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM prescriptions WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    await pool.execute(
      `UPDATE prescriptions SET 
        name = ?, source = ?, category = ?, composition = ?, 
        indications = ?, compatibility_analysis = ?, usage_instructions = ? 
      WHERE id = ?`,
      [
        name,
        source || null,
        category || null,
        composition,
        indications || null,
        compatibilityAnalysis || null,
        usageInstructions || null,
        id
      ]
    );

    res.json({ message: 'Prescription updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating prescription details', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM prescriptions WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Prescription not found' });
    }

    await pool.execute('DELETE FROM prescriptions WHERE id = ?', [id]);
    res.json({ message: 'Prescription deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting prescription record', error: error.message });
  }
});

module.exports = router;




const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/', authenticateToken, async (req, res) => {
  const { doctorId, category, query } = req.query;
  try {
    let sql = `
      SELECT t.id, t.doctor_id, t.title, t.category, t.tags, t.created_at, 
             d.name as doctor_name, u.real_name as creator_name
      FROM thoughts t
      JOIN doctors d ON t.doctor_id = d.id
      LEFT JOIN users u ON t.created_by = u.id
      WHERE 1=1
    `;
    const params = [];

    if (doctorId) {
      sql += ' AND t.doctor_id = ?';
      params.push(doctorId);
    }

    if (category) {
      sql += ' AND t.category = ?';
      params.push(category);
    }

    if (query) {
      sql += ' AND (t.title LIKE ? OR t.content LIKE ? OR t.tags LIKE ?)';
      const wildcard = `%${query}%`;
      params.push(wildcard, wildcard, wildcard);
    }

    sql += ' ORDER BY t.id DESC';
    const [rows] = await pool.execute(sql, params);
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving academic thoughts articles', error: error.message });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.execute(`
      SELECT t.*, d.name as doctor_name, u.real_name as creator_name
      FROM thoughts t
      JOIN doctors d ON t.doctor_id = d.id
      LEFT JOIN users u ON t.created_by = u.id
      WHERE t.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Thought article not found' });
    }

    res.json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving academic thought details', error: error.message });
  }
});

router.post('/', authenticateToken, async (req, res) => {
  const { doctorId, title, category, content, tags } = req.body;

  if (!doctorId || !title || !content) {
    return res.status(400).json({ message: 'Doctor ID, title, and content are required parameters' });
  }

  try {
    const [result] = await pool.execute(
      'INSERT INTO thoughts (doctor_id, title, category, content, tags, created_by) VALUES (?, ?, ?, ?, ?, ?)',
      [doctorId, title, category || null, content, tags || null, req.user.id]
    );

    res.status(201).json({ id: result.insertId, title, message: 'Academic article published successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error publishing academic article', error: error.message });
  }
});

router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { doctorId, title, category, content, tags } = req.body;

  if (!doctorId || !title || !content) {
    return res.status(400).json({ message: 'Doctor ID, title, and content are required parameters' });
  }

  try {
    const [check] = await pool.execute('SELECT id FROM thoughts WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Thought article not found' });
    }

    await pool.execute(
      'UPDATE thoughts SET doctor_id = ?, title = ?, category = ?, content = ?, tags = ? WHERE id = ?',
      [doctorId, title, category || null, content, tags || null, id]
    );

    res.json({ message: 'Academic article updated successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error updating academic article details', error: error.message });
  }
});

router.delete('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [check] = await pool.execute('SELECT id FROM thoughts WHERE id = ?', [id]);
    if (check.length === 0) {
      return res.status(404).json({ message: 'Thought article not found' });
    }

    await pool.execute('DELETE FROM thoughts WHERE id = ?', [id]);
    res.json({ message: 'Academic article deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Error deleting academic article', error: error.message });
  }
});

module.exports = router;





const express = require('express');
const router = express.Router();
const pool = require('../config/db');
const { authenticateToken } = require('../middleware/auth');

router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const [[{ count: docs }]] = await pool.execute('SELECT COUNT(*) as count FROM doctors');
    const [[{ count: cases }]] = await pool.execute('SELECT COUNT(*) as count FROM medical_cases');
    const [[{ count: rx }]] = await pool.execute('SELECT COUNT(*) as count FROM prescriptions');
    const [[{ count: thoughts }]] = await pool.execute('SELECT COUNT(*) as count FROM thoughts');

    // Get count of cases per doctor
    const [caseDistribution] = await pool.execute(`
      SELECT d.name, COUNT(c.id) as case_count 
      FROM doctors d
      LEFT JOIN medical_cases c ON d.id = c.doctor_id
      GROUP BY d.id
      ORDER BY case_count DESC
      LIMIT 10
    `);

    res.json({
      totals: { doctors: docs, cases, prescriptions: rx, thoughts },
      distribution: caseDistribution
    });
  } catch (error) {
    res.status(500).json({ message: 'Error retrieving aggregate stats', error: error.message });
  }
});

router.get('/herb-frequency', authenticateToken, async (req, res) => {
  const { doctorId } = req.query;
  try {
    let sql = 'SELECT prescription_herbs FROM medical_cases WHERE prescription_herbs IS NOT NULL';
    const params = [];

    if (doctorId) {
      sql += ' AND doctor_id = ?';
      params.push(doctorId);
    }

    const [rows] = await pool.execute(sql, params);
    const counts = {};

    rows.forEach(row => {
      try {
        const herbs = JSON.parse(row.prescription_herbs);
        if (Array.isArray(herbs)) {
          herbs.forEach(h => {
            if (h && h.name) {
              const name = h.name.trim();
              if (name) {
                counts[name] = (counts[name] || 0) + 1;
              }
            }
          });
        }
      } catch (err) {
        // Fallback for comma separated string
        if (row.prescription_herbs && typeof row.prescription_herbs === 'string') {
          const list = row.prescription_herbs.split(/[,，、\s]+/);
          list.forEach(name => {
            const cleanName = name.replace(/\d+g|\d+克|\d+/g, '').trim();
            if (cleanName) {
              counts[cleanName] = (counts[cleanName] || 0) + 1;
            }
          });
        }
      }
    });

    const frequencyList = Object.keys(counts)
      .map(name => ({ name, value: counts[name] }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 30);

    res.json(frequencyList);
  } catch (error) {
    res.status(500).json({ message: 'Error calculating herb frequencies', error: error.message });
  }
});

router.get('/co-occurrence', authenticateToken, async (req, res) => {
  const { doctorId } = req.query;
  try {
    let sql = 'SELECT prescription_herbs FROM medical_cases WHERE prescription_herbs IS NOT NULL';
    const params = [];

    if (doctorId) {
      sql += ' AND doctor_id = ?';
      params.push(doctorId);
    }

    const [rows] = await pool.execute(sql, params);
    const coMap = {};

    rows.forEach(row => {
      let herbs = [];
      try {
        const parsed = JSON.parse(row.prescription_herbs);
        if (Array.isArray(parsed)) {
          herbs = parsed.map(h => h && h.name ? h.name.trim() : '').filter(Boolean);
        }
      } catch (err) {
        if (row.prescription_herbs && typeof row.prescription_herbs === 'string') {
          herbs = row.prescription_herbs.split(/[,，、\s]+/)
            .map(name => name.replace(/\d+g|\d+克|\d+/g, '').trim())
            .filter(Boolean);
        }
      }

      // Unique herbs per prescription
      const uniqueHerbs = [...new Set(herbs)];
      for (let i = 0; i < uniqueHerbs.length; i++) {
        for (let j = i + 1; j < uniqueHerbs.length; j++) {
          const [h1, h2] = [uniqueHerbs[i], uniqueHerbs[j]].sort();
          const pairKey = `${h1}-${h2}`;
          coMap[pairKey] = (coMap[pairKey] || 0) + 1;
        }
      }
    });

    const links = Object.keys(coMap)
      .map(key => {
        const [source, target] = key.split('-');
        return { source, target, weight: coMap[key] };
      })
      .sort((a, b) => b.weight - a.weight)
      .slice(0, 50);

    // Collect all nodes mentioned in links
    const nodeNames = new Set();
    links.forEach(l => {
      nodeNames.add(l.source);
      nodeNames.add(l.target);
    });

    const nodes = Array.from(nodeNames).map(name => ({ name }));

    res.json({ nodes, links });
  } catch (error) {
    res.status(500).json({ message: 'Error calculating herb co-occurrences', error: error.message });
  }
});

router.get('/recommend', authenticateToken, async (req, res) => {
  const { symptoms } = req.query;
  if (!symptoms) {
    return res.status(400).json({ message: 'Symptoms query parameter is required' });
  }

  try {
    const keywords = symptoms.split(/[,，、\s]+/).filter(Boolean);
    if (keywords.length === 0) {
      return res.json([]);
    }

    // Retrieve cases
    const [rows] = await pool.execute(`
      SELECT c.id, c.case_number, c.patient_gender, c.patient_age, 
             c.chief_complaint, c.diagnosis_tcm, c.therapeutic_principle,
             c.prescription_name, c.prescription_herbs, c.usage_method,
             d.name as doctor_name
      FROM medical_cases c
      JOIN doctors d ON c.doctor_id = d.id
    `);

    const recommendations = rows.map(item => {
      let score = 0;
      keywords.forEach(kw => {
        if (item.chief_complaint && item.chief_complaint.includes(kw)) score += 3;
        if (item.diagnosis_tcm && item.diagnosis_tcm.includes(kw)) score += 5;
        if (item.therapeutic_principle && item.therapeutic_principle.includes(kw)) score += 2;
        if (item.prescription_name && item.prescription_name.includes(kw)) score += 2;
        if (item.prescription_herbs && item.prescription_herbs.includes(kw)) score += 1;
      });

      return { ...item, score };
    })
    .filter(item => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 5);

    res.json(recommendations);
  } catch (error) {
    res.status(500).json({ message: 'Error performing recommendations query', error: error.message });
  }
});

module.exports = router;



-- 创建数据库
CREATE DATABASE IF NOT EXISTS `tcm_inheritance` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `tcm_inheritance`;

-- 1. 用户表
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) UNIQUE NOT NULL,
  `password` VARCHAR(255) NOT NULL,
  `real_name` VARCHAR(50) NOT NULL,
  `role` VARCHAR(20) DEFAULT 'inheritor',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. 名老中医档案表
CREATE TABLE IF NOT EXISTS `doctors` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(50) NOT NULL,
  `avatar` VARCHAR(255) DEFAULT NULL,
  `title` VARCHAR(50) NOT NULL,
  `school` VARCHAR(100) DEFAULT NULL,
  `specialty` TEXT DEFAULT NULL,
  `disciples` TEXT DEFAULT NULL,
  `biography` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. 经验处方表
CREATE TABLE IF NOT EXISTS `prescriptions` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `source` VARCHAR(100) DEFAULT NULL,
  `category` VARCHAR(50) DEFAULT NULL,
  `composition` TEXT NOT NULL,
  `indications` TEXT DEFAULT NULL,
  `compatibility_analysis` TEXT DEFAULT NULL,
  `usage_instructions` TEXT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. 结构化医案表
CREATE TABLE IF NOT EXISTS `medical_cases` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` INT NOT NULL,
  `case_number` VARCHAR(50) NOT NULL,
  `patient_gender` VARCHAR(10) DEFAULT NULL,
  `patient_age` INT DEFAULT NULL,
  `patient_occupation` VARCHAR(50) DEFAULT NULL,
  `chief_complaint` TEXT NOT NULL,
  `diagnostic_inspect` TEXT DEFAULT NULL,
  `diagnostic_listen` TEXT DEFAULT NULL,
  `diagnostic_inquire` TEXT DEFAULT NULL,
  `diagnostic_palpate` TEXT DEFAULT NULL,
  `syndrome_differentiation` TEXT DEFAULT NULL,
  `diagnosis_tcm` VARCHAR(100) DEFAULT NULL,
  `diagnosis_western` VARCHAR(100) DEFAULT NULL,
  `therapeutic_principle` TEXT DEFAULT NULL,
  `prescription_name` VARCHAR(100) DEFAULT NULL,
  `prescription_herbs` TEXT DEFAULT NULL,
  `usage_method` TEXT DEFAULT NULL,
  `follow_up_records` TEXT DEFAULT NULL,
  `appreciation` TEXT DEFAULT NULL,
  `created_by` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. 学术思想表
CREATE TABLE IF NOT EXISTS `thoughts` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `doctor_id` INT NOT NULL,
  `title` VARCHAR(255) NOT NULL,
  `category` VARCHAR(50) DEFAULT NULL,
  `content` MEDIUMTEXT NOT NULL,
  `tags` VARCHAR(255) DEFAULT NULL,
  `created_by` INT DEFAULT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE CASCADE,
  FOREIGN KEY (`created_by`) REFERENCES `users`(`id`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;




