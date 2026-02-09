import request from '@/config/axios'
import type {
  SearchUserType,
  UserType,
  ResetUserPasswordType,
  UpdateUserPassworkType
} from './types'

export const getUserListApi = (data: SearchUserType): Promise<IResponse> => {
  return request.post({ url: '/api/user/getlist', data })
}
export const getUserRoleListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/user/getrolelist', data })
}
export const delUserApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/user/del', data })
}

export const addUserApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/user/add', data })
}

export const updateUserApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/user/update', data })
}

export const resetUserPasswordApi = (data: ResetUserPasswordType): Promise<IResponse> => {
  return request.post({ url: '/api/user/resetpwd', data })
}

export const updateUserPasswordApi = (data: UpdateUserPassworkType): Promise<IResponse> => {
  return request.post({ url: '/api/user/updatepwd', data })
}
