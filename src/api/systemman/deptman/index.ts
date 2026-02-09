import request from '@/config/axios'
import type { SearchDeptType, DeptType } from './types'

export const getDeptListApi = (data: SearchDeptType): Promise<IResponse> => {
  return request.post({ url: '/api/dept/getlist', data })
}

export const addDeptApi = (data: DeptType): Promise<IResponse> => {
  return request.post({ url: '/api/dept/add', data })
}

export const delDeptApi = (data: DeptType): Promise<IResponse> => {
  return request.post({ url: '/api/dept/del', data })
}

export const updateDeptApi = (data: DeptType): Promise<IResponse> => {
  return request.post({ url: '/api/dept/update', data })
}

export const getDeptSimpleLisApi = (): Promise<IResponse> => {
  return request.post({ url: '/api/dept/getsimplelist' })
}
