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
