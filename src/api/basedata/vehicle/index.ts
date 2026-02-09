import request from '@/config/axios'
import type { SearchVehicleType, VehicleType } from './types'

export const getVehicleListApi = (data: SearchVehicleType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/getlist', data })
}

export const addVehicleApi = (data: VehicleType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/add', data })
}

export const delVehicleApi = (data: VehicleType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/delete', data })
}

export const updateVehicleApi = (data: VehicleType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/update', data })
}
// 获取车牌数据
export const getVehicleSimpleListApi = (data: VehicleType): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/getsimplelist', data })
}
/**
 * 批量删除车辆信息
 * param{
 * "vehicleIds":[123,1234]
 * }
 */
export const batchDeletevehicleApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/batchdelete', data })
}
/**
 * 批量删除车辆信息
 * param{
 * "vehicleIds":[123,1234]
 * }
 */
export const batchUpdateVehicleDeptApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehicle/batchupdatedept', data })
}
