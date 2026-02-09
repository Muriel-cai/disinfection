import request from '@/config/axios'
import type { SearchDeviceType, DeviceType } from './types'

export const getDeviceListApi = (data: SearchDeviceType): Promise<IResponse> => {
  return request.post({ url: '/api/device/getlist', data })
}

export const addDeviceApi = (data: DeviceType): Promise<IResponse> => {
  return request.post({ url: '/api/device/add', data })
}

export const delDeviceApi = (data: DeviceType): Promise<IResponse> => {
  return request.post({ url: '/api/device/delete', data })
}

export const updateDeviceApi = (data: DeviceType): Promise<IResponse> => {
  return request.post({ url: '/api/device/update', data })
}

export const getDeviceSimpleListApi = (data: DeviceType): Promise<IResponse> => {
  return request.post({ url: '/api/device/getsimplelist', data })
}

//批量删除设备
/**
 * @param data {
 *  deviceIds: 设备号
 * }
 */
export const batchdeleteDeviceApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/batchdelete', data })
}

/**批量修改设备部门
 * {
     "deviceIds":[123,1234],
     "deptId":1234
}
 * 
 */
export const batchUpdateDeptDeviceApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/batchupdatedept', data })
}

/**
 * 获取设备状态列表信息
 * param{
 * deptId: 部门ID
 * deviceModel：
 * deviceNo: 设备号
 * pageIndex
 * pageSize
 * }
 */
export const getStatusListApi = (data: SearchDeviceType): Promise<IResponse> => {
  return request.post({ url: '/api/device/statuslist', data })
}
/**
 * 设备详情
 * param{
 * deviceNo: 设备号
 * }
 */

export const getBaseparamsApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/getbaseparams', data })
}
/**
 * 设置设备手动消杀时长
 * deviceNo: 设备号
 * timeLong：  //单位分钟 取值 1- 30分钟
 */
export const setManualtimelongApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/setmanualtimelong', data })
}
/**
 * 关闭或开启围栏
 * deviceNo: 设备号
 * switch  //0-关闭 1-开启
 */
export const setFenceswitchApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/setfenceswitch', data })
}
/**
 * 开始或关闭消杀计划
 * deviceNo: 设备号
 * switch  //0-关闭 1-开启
 */
export const setPlanswitchApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/setplanswitch', data })
}
/**
 * 设置围栏
 * deviceNo: 设备号
 * radius  半径单位米
 * lat  //纬度 火星坐标
 * lng  //经度 火星坐标
 */
export const setFencecircleApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/setfencecircle', data })
}
/**
 * 获取围栏信息
 */
export const getfencecircleApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/getfence', data })
}

/**
 * 读取消杀计划
 * deviceNo: 设备号
 * radius  半径单位米
 * lat  //纬度 火星坐标
 * lng  //经度 火星坐标
 */
export const getPlanApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/getplan', data })
}
/**
 * 设置消杀计划
 * deviceNo: 设备号
 * radius  半径单位米
 * lat  //纬度 火星坐标
 * lng  //经度 火星坐标
 */
export const setPlanApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/setplan', data })
}
/**
 * 设备定位查询
 * deviceNo: 设备号
 */
export const getPosApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/getpos', data })
}
/**
 * 软件升级
 * deviceNo: 设备号
 */
export const upGradeApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/upgrade', data })
}
/**
 * 软件升级
 * deviceNo: 设备号
 */
export const restartApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/restart', data })
}
/**
 * 设备开门
 * deviceNo: 设备号
 */
export const opendoorApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/opendoor', data })
}

/**
 * 设备关门
 * deviceNo: 设备号
 */
export const closedoorApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/device/closedoor', data })
}
