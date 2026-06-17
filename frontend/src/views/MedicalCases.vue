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
