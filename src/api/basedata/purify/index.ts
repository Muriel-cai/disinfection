import request from '@/config/axios'
import type { SearchType, PurifyType } from './types'
/**获取净化设备信息 */
export const getPurifListApi = (data: SearchType): Promise<IResponse> => {
  return request.post({ url: '/api/purification/getlist', data })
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
export const getPurifyStatusListApi = (data: SearchType): Promise<IResponse> => {
  return request.post({ url: '/api/purification/statuslist', data })
}

/**修改净化设备信息 */

export const updatePurifApi = (data: PurifyType): Promise<IResponse> => {
  return request.post({ url: '/api/purification/update', data })
}
/**新增净化设备信息 */
export const addPurifApi = (data: PurifyType): Promise<IResponse> => {
  return request.post({ url: '/api/purification/add', data })
}

export const delPurifApi = (data: PurifyType): Promise<IResponse> => {
  return request.post({ url: '/api/purification/delete', data })
}

/**
 * 获取机构简要净化设备列表
 * param{
 * deviceNo: 设备号
 * }
 */

export const getPurifSimpleListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/getsimplelist', data })
}

/**未知 */
export const getVehiclepurifyListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/vehiclepurify/getlist', data })
}
/**批量删除
 * param{
 *  deviceIds: [设备号]
 * }
 *
 */
export const batchdeletepurifyApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/purification/batchdelete', data })
}
