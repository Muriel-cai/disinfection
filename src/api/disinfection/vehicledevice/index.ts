import request from '@/config/axios'
import type { DisinfectionType } from './types'
// 获取车辆消杀列表
export const getVehicleDeviceListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/getlist', data })
}
export const getVehicleDeviceListApi1 = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/getlistnew', data })
}

// 消杀
export const disinfectionDeviceApi = (data: DisinfectionType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/disinfection', data })
}

// 新增车辆设备信息
export const disinfectionDeviceBindApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/bind', data })
}
// 删除车辆设备信息
export const disinfectionDeviceDelApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/del', data })
}
// 修改车辆设备信息
export const disinfectionDeviceUpdateApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/update', data })
}
// 停止消杀
export const stopDisinfectionDeviceApi = (data: DisinfectionType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/stopdisinfection', data })
}
// 批量停止消杀
export const batchStopDisinfectionDeviceApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/batchstopdisinfection', data })
}

// 批量消杀
export const batchDisinfectionDeviceApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/batchdisinfection', data })
}
// 获取设备详情
export const getVehicleInfoApi = (data: DisinfectionType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicledevice/getinfo', data })
}
