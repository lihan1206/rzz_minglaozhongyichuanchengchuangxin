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
