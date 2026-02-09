<script setup lang="ts">
import { reactive, ref } from 'vue'
import {
  ElForm,
  ElFormItem,
  FormRules,
  FormInstance,
  ElInput,
  ElTable,
  ElTableColumn,
  ElTreeSelect,
  ElRadioGroup,
  ElInputNumber,
  ElRadio,
  ElButton,
  ElTag,
  ElDialog,
  ElMessage,
  ElPopconfirm
} from 'element-plus'
import { Search, Plus } from '@element-plus/icons-vue'
import {
  getSysMenuList,
  deleteSysMenuApi,
  addSysMenuApi,
  updateSysMenuApi
} from '@/api/systemman/menuman'
import { SearchMenuType } from '@/api/systemman/menuman/types'
import { onMounted } from 'vue'
import { number } from 'vue-types'
import { extend, pick } from 'lodash'

const filters = reactive({
  name: ''
})
const DialogShow = ref(false)
const loading = ref(false)
const tableTreeDdata = ref()
const menuTreeData = ref()
const menuInfo = reactive({
  editType: 1,
  Menuid: '', // 编号
  menuName: '', // 菜单名称
  componentName: '', // 组件名称
  component: '', // 组件路由地址
  noCache: undefined, //是否缓存 0-缓存 1-不缓存
  parentId: undefined, //父菜单ID，一级菜单为0
  url: '', //菜单URL,类型：1.普通页面（如用户管理， /sys/user） 2.嵌套完整外部页面，以http(s)开头的链接 3.嵌套服务器页面，使用iframe:前缀+目标URL(如SQL监控， iframe:/druid/login.html, iframe:前缀会替换成服务器地址)
  perms: '', //授权(多个用逗号分隔，如：sys:user:add,sys:user:edit)
  type: undefined, //类型   0：目录   1：菜单   2：按钮
  icon: '', //菜单图标
  orderNum: undefined // //菜单排序 升序
})

const defaultProps = {
  children: 'children',
  label: 'name',
  value: 'id'
}
const ruleFormRef = ref<FormInstance>()
const menuRules = reactive<FormRules>({
  // deviceNo: [
  //   { required: true, message: '请输入设备号', trigger: 'blur' },
  //   { min: 1, max: 30, message: '账号长度1到30', trigger: 'blur' }
  // ]
})
onMounted(() => {
  console.log(`the component is now mounted.`)

  getMenulist()
})

const getMenulist = async () => {
  let fd: SearchMenuType = {
    menuName: '123'
  }
  const res = await getSysMenuList(fd)
  // console.log('getSysMenuList', res)
  // console.log('getSysMenuList', res.data)
  tableTreeDdata.value = res.data
  let datalist = [
    {
      id: 0,
      name: '根部',
      children: []
    }
  ]
  datalist.push(...res.data)
  menuTreeData.value = datalist
}

const handleDelete = async (menuId) => {
  let data = {
    menuId: menuId
  }
  await deleteSysMenuApi(data)
    .then((res) => {
      // console.log('res', res.data)
      ElMessage({
        message: '删除成功',
        type: 'success'
      })
      getMenulist()
    })
    .catch((err) => {
      console.log(err)
    })
}

// function handleEdit(type, datarow) {
//   console.log('编辑', datarow)
// }
function handleEdit(type, row) {
  menuInfo.editType = type
  // console.log(row, '====row')
  ;(menuInfo.Menuid = row.id), // 编号
    (menuInfo.menuName = row.name), // 菜单名称
    (menuInfo.componentName = row.parentName), // 组件名称
    (menuInfo.component = row.component), // 组件路由地址
    (menuInfo.parentId = row.parentId), //父菜单ID，一级菜单为0
    (menuInfo.url = row.url), //菜单URL,类型：1.普通页面（如用户管理， /sys/user） 2.嵌套完整外部页面，以http(s)开头的链接 3.嵌套服务器页面，使用iframe:前缀+目标URL(如SQL监控， iframe:/druid/login.html, iframe:前缀会替换成服务器地址)
    (menuInfo.perms = row.perms), //授权(多个用逗号分隔，如：sys:user:add,sys:user:edit)
    (menuInfo.type = row.type), //类型   0：目录   1：菜单   2：按钮
    (menuInfo.icon = row.icon), //菜单图标
    (menuInfo.orderNum = row.orderNum) // //菜单排序 升序
  DialogShow.value = true
}
const handleNodeClick = () => {}

const handleSaveInfo = async (formEl: FormInstance | undefined) => {
  if (!formEl) return
  loading.value = true
  await formEl.validate((valid, fields) => {
    if (valid) {
      ;(menuInfo.editType == 1 ? addSysMenuApi(menuInfo) : updateSysMenuApi(menuInfo))
        .then((res) => {
          loading.value = false
          ElMessage({
            message: menuInfo.editType == '1' ? '新增成功' : '修改成功',
            type: 'success'
          })
          getMenulist()
          DialogShow.value = false
        })
        .catch((err) => {
          console.log(err)
        })
    } else {
      console.log('error submit!', fields)
    }
  })
  formEl.resetFields()
}
</script>

<template>
  <div>
    <!--工具栏-->
    <div class="toolbar bg-[var(--el-color-white)] mb-20px p-16px pt-12px pb-0px">
      <ElForm :inline="true" v-model="filters">
        <ElFormItem label="名称">
          <ElInput placeholder="名称" v-model="filters.name" />
        </ElFormItem>
        <ElFormItem>
          <ElButton :icon="Search" label="查询" perms="sys:menu:view" type="primary">查询</ElButton>
        </ElFormItem>
      </ElForm>
    </div>

    <!--表格树内容栏-->
    <div class="bg-[var(--el-color-white)] p-16px">
      <div class="mb-10px">
        <ElButton type="primary" @click="handleEdit(1, {})"
          ><i class="iconfont mr-10px icon-jiahao"> </i>新增</ElButton
        >
      </div>
      <div class="border-1 border-solid border-[var(--table-border-color)]">
        <ElTable
          :data="tableTreeDdata"
          style="width: 100%"
          rowKey="id"
          v-loading="loading"
          element-loading-text="加载中"
          class="listTable"
          :header-cell-style="{
            background: 'var(--table-header-bg-color)',
            color: 'var(--el-text-color-primary)'
          }"
        >
          <ElTableColumn prop="id" header-align="center" align="center" width="180" label="ID" />
          <ElTableColumn prop="name" header-align="center" type="" width="150" label="名称" />
          <ElTableColumn header-align="center" align="center" label="图标">
            <template #default="scope">
              <Icon
                v-if="scope.row.icon"
                :icon="scope.row.icon"
                color="var(--el-color-primary)"
                :size="18"
              />
            </template>
          </ElTableColumn>
          <ElTableColumn prop="type" header-align="center" align="center" label="类型">
            <template #default="scope">
              <ElTag v-if="scope.row.type === 0" size="small">目录</ElTag>
              <ElTag v-else-if="scope.row.type === 1" size="small" type="success">菜单</ElTag>
              <ElTag v-else-if="scope.row.type === 2" size="small" type="info">按钮</ElTag>
            </template>
          </ElTableColumn>
          <ElTableColumn
            prop="parentName"
            header-align="center"
            align="center"
            width="120"
            label="上级菜单"
          />
          <ElTableColumn
            prop="url"
            header-align="center"
            width="150"
            :show-overflow-tooltip="true"
            label="菜单URL"
          />
          <ElTableColumn
            prop="perms"
            header-align="center"
            align="center"
            width="150"
            :show-overflow-tooltip="true"
            label="授权标识"
          />
          <ElTableColumn prop="orderNum" header-align="center" align="center" label="排序" />
          <ElTableColumn
            fixed="right"
            header-align="center"
            align="center"
            width="185"
            label="操作"
          >
            <template #default="scope">
              <ElButton
                link
                label="编辑"
                perms="sys:menu:edit"
                @click="handleEdit(2, scope.row)"
                type="primary"
                >编辑</ElButton
              >

              <el-popconfirm
                width="200"
                title="删除此设备，是否继续？"
                @confirm="handleDelete(scope.row.id)"
              >
                <template #reference>
                  <el-button type="primary" size="small" link @click.stop="" perms="sys:menu:delete"
                    >删除
                  </el-button>
                </template>
              </el-popconfirm>
            </template>
          </ElTableColumn>
        </ElTable>
      </div>
      <ElDialog v-model="DialogShow" width="30em" draggable>
        <template #header>
          <span>{{ editType === 1 ? '新增' : '编辑' }}菜单</span>
        </template>
        <ElForm
          ref="ruleFormRef"
          :rules="menuRules"
          :model="menuInfo"
          label-width="100px"
          class="demo-ruleForm"
          size="default"
          status-icon
        >
          <ElFormItem label="所属层级" prop="parentId">
            <ElTreeSelect
              v-model="menuInfo.parentId"
              :data="menuTreeData"
              check-strictly
              :props="defaultProps"
              @node-click="handleNodeClick"
              :render-after-expand="false"
              style="width: 100%"
            />
          </ElFormItem>
          <ElFormItem label="菜单名称" prop="menuName">
            <ElInput v-model="menuInfo.menuName" />
          </ElFormItem>
          <ElFormItem label="组件名称" prop="componentName">
            <ElInput v-model="menuInfo.componentName" />
          </ElFormItem>
          <ElFormItem label="组件路径" prop="component">
            <ElInput v-model="menuInfo.component" />
          </ElFormItem>
          <ElFormItem label="菜单URL" prop="menuName">
            <ElInput v-model="menuInfo.url" />
          </ElFormItem>
          <ElFormItem label="菜单Icon" prop="icon">
            <ElInput v-model="menuInfo.icon" />
          </ElFormItem>
          <ElFormItem label="授权" prop="perms">
            <ElInput v-model="menuInfo.perms" />
          </ElFormItem>
          <!-- <ElFormItem label="组件路由地址" prop="component">
            <ElInput v-model="menuInfo.component" />
          </ElFormItem> -->
          <ElFormItem label="菜单类型" prop="type">
            <el-radio-group v-model="menuInfo.type">
              <el-radio :label="0">目录</el-radio>
              <el-radio :label="1">菜单</el-radio>
              <el-radio :label="2">按钮</el-radio>
            </el-radio-group>
          </ElFormItem>
          <ElFormItem label="排序" prop="orderNum">
            <el-input-number v-model="menuInfo.orderNum" :min="1" :max="900" />
          </ElFormItem>
        </ElForm>

        <template #footer>
          <span class="dialog-footer text-center">
            <el-button @click="DialogShow = false">关闭</el-button>
            <el-button type="primary" @click="handleSaveInfo(ruleFormRef)"> 保存 </el-button>
          </span>
        </template>
      </ElDialog>
    </div>
  </div>
</template>

<style lang="less" scoped></style>
