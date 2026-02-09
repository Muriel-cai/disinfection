<script setup lang="ts">
const deviceNo = ref()
const deviceName = ref()
</script>
<template>
  <div>
    <h1>标题 columns var table</h1>
    <p>last title </p>
    <p class="btitle"> the component is now mounted.formatTime </p>
    <p> center adl toolbar vite block quote accept waring </p>
    <b> use block vue man block quote lab let</b>
    <div></div>
    <div>
      parentMethod ctrl+c ctrl+v scoped
      <param name="date" value="123" />
      param between backspace height must
      <!-- 编辑新增计划弹框 -->
      <!-- 
        <DialogEqipPlan ref="PlanDialog" :deviceNo="deviceNo" planDialogMode="2" @save="getPlanList" />
        <DialogTest ref="RefTest" :paramData="paramData" deviceNo="deviceNo" /> 
      -->
    </div>
  </div>
</template>
<style lang="less" scoped>
.toolbar {
  width: 100%;
  height: auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  /** grid  flex 样式布局 columns */
  display: grid;
  grid-template: repeat(2, 1rf);
  grid-template-columns: auto;
  text-align: center;
  line-height: 20px;
  font-size: 12px;
}
.demo-pagination-block + .demo-pagination-block {
  margin-top: 10px;
}
.demo-pagination-block .demonstration {
  margin-bottom: 16px;
  text-align: center;
  font-size: 16px;
  font-weight: normal;
  text-decoration: dashed;
}
</style>
