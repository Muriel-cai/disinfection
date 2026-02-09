export type SearchRoleType = {
  roleName?: string
  pageIndex?: number
  pageSize?: number
}

export type RoleType = {
  roleId?: number
  roleName?: string
  status?: number
  delFlag?: number
  createBy?: string
  createTime?: string
  updateBy?: string
  updateTime?: string
}

export type RoleRightType = {
  roleId?: number
  rightList?: Array<RightType>
}

export type RightType = {
  roleId?: number
  menuId?: number
}
