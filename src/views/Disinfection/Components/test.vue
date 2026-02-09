<script lang="ts" setup>
import { ref, onMounted, defineExpose, nextTick, defineEmits } from 'vue'
import { ElButton } from 'element-plus'
import { propTypes } from '@/utils/propTypes'

defineProps({
  num: propTypes.number.def(undefined)
  // name: propTypes.string.def(undefined)
})
const name = ref('233')
onMounted(() => {})

const emit = defineEmits(['add'])

const setNum = () => {
  emit('add', name.value)
}

// export default {
//   props: {
//     num: {
//       type: Number,
//       default: undefined
//     }
//   },
//   setup() {
//     const name = ref('233')
//     const emits = defineEmits(['add'])
//     const setNum = () => {
//       console.log('setNum---测试')
//       emits('add', name.value)
//     return { setNum }
//   }
// }
</script>
<!--自定义--测试通用Btn-->
<template>
  <!--表格树内容栏-->
  <!--消杀计划---->

  <div class="px-19 py-10px" style="width: 100%">
    <el-button @click="setNum" type="primary"> 测试组件--{{ num }}- </el-button>
  </div>
</template>
<style lang="less" scoped></style>
