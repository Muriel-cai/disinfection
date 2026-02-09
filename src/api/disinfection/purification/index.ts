import request from '@/config/axios'
import type { Type } from './types'
// 获取车辆净化设备列表
export const getPurifListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/statuslist', data })
}
//车辆净化监测设备绑定
export const bindPurifListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/vehiclebind', data })
}
//解绑车辆净化监测设备
export const unbindPurifListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/vehicleunbind', data })
}

//修改车辆净化监测设备
export const updatePurifListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/vehicleupdate', data })
}
/**
 * 获取机构净化监测设备简要信息
 * deptId :number
 */
export const getPurifSimplelist = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/getsimplelist', data })
}
