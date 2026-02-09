export type MenuInfoType = {
  menuId?: number
  menuName?: string
  parentId?: number
  orderNum?: Number
  path?: string
  component?: string
  componentName?: string
  noCache?: boolean
  type?: number
  visible?: number
  status?: number
  perms?: string
  icon?: string
  createBy?: string
  createTime?: string
  updateBy?: string
  updateTime?: string
  remark?: string
}

export type SearchMenuType = {
  menuName?: string
}
