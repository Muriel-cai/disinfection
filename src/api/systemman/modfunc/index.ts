import request from '@/config/axios'
import type { ModFuncData } from './types'

export const getSysMenuListApi = (params: any): Promise<IResponse> => {
  return request.get({ url: '/systemman/sysmenu/list', params })
}

export const saveSysMenuApi = (data: Partial<ModFuncData>): Promise<IResponse> => {
  return request.post({ url: '/systemman/sysmenu/save', data })
}

export const getSysMenuDetailApi = (id: string): Promise<IResponse<ModFuncData>> => {
  return request.get({ url: '/systemman/sysmenu/detail', params: { id } })
}

export const delSysMenuListApi = (ids: string[] | number[]): Promise<IResponse> => {
  return request.post({ url: '/systemman/sysmenu/delete', data: { ids } })
}
