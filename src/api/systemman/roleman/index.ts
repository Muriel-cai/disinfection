import request from '@/config/axios'
import type { SearchRoleType, RoleType, RoleRightType } from './types'

export const getRoleListApi = (data: SearchRoleType): Promise<IResponse> => {
  return request.post({ url: '/api/role/getlist', data })
}

export const getRoleSimpleListApi = (): Promise<IResponse> => {
  return request.post({ url: '/api/role/getsimplelist' })
}

export const addRoleApi = (data: RoleType): Promise<IResponse> => {
  return request.post({ url: '/api/role/add', data })
}

export const delRoleApi = (data: RoleType): Promise<IResponse> => {
  return request.post({ url: '/api/role/del', data })
}

export const updateRoleApi = (data: RoleType): Promise<IResponse> => {
  return request.post({ url: '/api/role/update', data })
}
export const saveRoleRightApi = (data: RoleRightType): Promise<IResponse> => {
  return request.post({ url: '/api/role/saveright', data })
}

export const getRoleRightListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/role/getrightlist', data })
}
