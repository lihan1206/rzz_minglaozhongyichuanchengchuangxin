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
