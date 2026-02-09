import request from '@/config/axios'
import { PlanType } from './types'
/**
 * 获取 消杀计划 列表
 * deptId （number ）:部门编码
 * planName（string）: 计划名称
 */
export const getDisinfectionPlanListApi = (data: PlanType): Promise<IResponse> => {
  return request.post({ url: '/api/plan/getlist', data })
}
/**
 * 删除消杀计划
 * planId (number)： 计划ID
 */
export const delDisinfectionPlanApi = (data: PlanType): Promise<IResponse> => {
  return request.post({ url: '/api/plan/del', data })
}
/**
 * 停用或启用消杀计划
 * planId (number)： 计划ID
 *  status (number): 状态
 */
export const updateStatusPlanApi = (data: PlanType): Promise<IResponse> => {
  return request.post({ url: '/api/plan/updatestatus', data })
}
/**
 * 修改消杀计划
 */
export const updateDisinfectionPlanApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/plan/update', data })
}
/**
 * 新增消杀计划
 */
export const addDisinfectionPlanApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/plan/add', data })
}

/**
 * 同步消杀计划
 * planID  计划编码
 * vehicleList []  车辆代码数组
 */
export const syncplanApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/plan/syncplan', data })
}
