import request from '@/config/axios'
import type { SearchDriverType, DriverType, ImportType } from './types'
/**
 * 获取司机信息
 * deptid?: number
 * drivername?: string
 * phone?: string
 * staffNo?: string //员工编号
 */
export const getDriverListApi = (data: SearchDriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/getlist', data })
}
/**
 * 添加司机信息
 *
 */
export const addDriverApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/add', data })
}
/**
 * 删除司机信息
 */
export const delDriverApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/delete', data })
}
/**
 * 修改司机信息
 */
export const updateDriverApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/update', data })
}
/**
 * 重置司机密码
 */
export const resetPasswordApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/resetpassword', data })
}
/**
 *  导入司机信息
 * deptId : 部门ID
 * datalist ： {
 * driverName ： 用户名
 * sex： 性别
 * phone ： 手机号
 * loginAcct： 登录名称
 * loginPwd ：登录密码
 * staffNo ： 员工号
 * remark ：备注
 * }
 */
export const importdataDriverApi = (data: ImportType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/importdrivervehicle', data })
}
/**
 * 获取司机车辆信息
 */
export const vehiclelistApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/vehiclelist', data })
}
/**
 * 添加司机车辆信息
 */
export const driverVehicleAddApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/vehicleadd', data })
}
/**
 *  修改司机车辆信息
 */
export const driverVehicleUpdataApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/vehicleupdate', data })
}
/**
 *   删除司机车辆信息
 */
export const drivervehicleDeleteApi = (data: DriverType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/vehicledelete', data })
}
/**
 *   导入司机车辆信息
 * deptId : 部门ID
 * datalist ： {
 * driverName ： 用户名
 * vehicleNo： 设备编号
 * staffNo ： 员工号
 * customNo : 自编号
 * }
 */
export const importvehicleDriverApi = (data: ImportType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/importvehicledata', data })
}
/**批量删除司机信息 */
export const batchdeleteDriverApi = (data: ImportType): Promise<IResponse> => {
  return request.post({ url: '/api/driver/batchdelete', data })
}
