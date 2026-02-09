<template>
  <!--设置计划弹框-->
  <ElDialog v-model="dialogEditVisible" width="420">
    <div class="mb-10px">计划名称：{{ props.planName }}</div>
    <div>
      所属机构：
      <ElTreeSelect
        v-model="vehicleList"
        :data="deptListDataSearch"
        check-strictly
        clearable
        multiple
        :props="defaultProps"
        value-key="deptId"
        node-key="deptId"
        :render-after-expand="false"
        show-checkbox
        append-to-body="true"
        :default-expanded-keys="defaultExpandedNodes"
      />
    </div>
    <div class="hei200"></div>
    <template #footer>
      <el-button @click="dialogEditVisible = false" size="small">关闭</el-button>
      <el-button type="primary" @click="savePlanSyncEdit()" size="small"> 保存 </el-button>
    </template>
  </ElDialog>
</template>

<script setup lang="ts">
import { ElButton, ElDialog, ElTreeSelect, ElMessage } from 'element-plus'
import { reactive, onMounted, PropType, ref, defineExpose } from 'vue'
import { getDeptSimpleLisApi } from '@/api/systemman/deptman'
import { syncplanApi } from '@/api/disinfection/disinfectionPlan'

const props = defineProps({
  planId: {
    type: Number,
    default: () => null
  },
  planName: {
    type: String,
    default: () => null
  }
})
const dialogEditVisible = ref(false)
const deptListDataSearch = reactive([])
const defaultProps = {
  children: 'children',
  label: 'deptName',
  value: 'deptId'
}
const vehicleList = ref([])
const emit = defineEmits(['save'])
onMounted(() => {
  getDeptSimpleList()
})
const open = () => {
  dialogEditVisible.value = true
}
const getDeptSimpleList = async () => {
  await getDeptSimpleLisApi()
    .then((res) => {
      deptListDataSearch.push(...res.data)
      // deptListDataDialog.value = res.data
    })
    .catch((err) => {
      console.log(err)
    })
}
const savePlanSyncEdit = async () => {
  let param = {
    planId: props.planId,
    vehicleList: vehicleList.value
  }
  console.log('保存同步！---', vehicleList)
  if (vehicleList.value.length < 1) {
    ElMessage({
      message: '请选择需要同步的机构！',
      type: 'error'
    })
    return
  }
  await syncplanApi(param)
    .then((res) => {
      console.log(res)
      ElMessage({
        message: '同步成功',
        type: 'success'
      })
    })
    .catch((err) => {
      console.log(err, '接口错误')
    })
}
const handleCheckChange = (data: Tree, checked: boolean, indeterminate: boolean) => {
  console.log(data, checked, indeterminate)
  vehicleList.value
}
defineExpose({ open })
</script>

<style lang="less" scoped>
.hei200 {
  height: 180px;
}

.timeLongBox {
  display: flex;
  width: 100%;

  .timeLongS {
    :deep(.el-slider__input) {
      width: 80px;
    }
  }

  .TimeMin {
    display: inline-block;
    width: 34px;
    margin-left: 10px;
    line-height: 24px;
  }
}
</style>
