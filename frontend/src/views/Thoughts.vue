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
