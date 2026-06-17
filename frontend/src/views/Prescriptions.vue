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
