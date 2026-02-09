export type SearchUserType = {
  nickName?: string
  deptId?: number
  pageIndex?: number
  pageSize?: number
}

export type UserType = {
  userId?: string
  userName?: string
  password?: string
  nickName?: string
  userType?: string
  email?: string
  mobile?: string
  status?: string
  deptId?: string
  createBy?: string
  createTime?: string
  updateBy?: string
  updateTime?: string
  delFlag?: string
  remark?: string
}

export type ResetUserPasswordType = {
  userId?: number
  password?: string
}

export type UpdateUserPassworkType = {
  oldPwd?: string
  newPwd?: string
  confirmPwd?: string
}
