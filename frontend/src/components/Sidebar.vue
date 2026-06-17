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
