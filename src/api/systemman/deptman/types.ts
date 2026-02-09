export type SearchDeptType = {
  deptName?: string
}

export type DeptType = {
  deptId?: number
  parentId?: number
  parentName?: string
  ancetors?: string
  deptName?: string
  level?: number
  orderNum?: number
  leader?: string
  phone?: string
  email?: string
  status?: number
  delFlag?: number
  createBy?: string
  createTime?: string
  updateBy?: string
  updateTime?: string
}
