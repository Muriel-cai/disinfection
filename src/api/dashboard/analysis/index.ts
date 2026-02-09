import request from '@/config/axios'
import request from '@/config/axios'
import type { SearchType } from './types'

export const getstatcountApi = (): Promise<IResponse> => {
  return request.post({ url: '/api/home/statcount' })
}

export const getCountApi = (): Promise<IResponse> => {
  return request.get({ url: '/analysis/total' })
}
//获取今日小时情况
export const getUserAccessSourceApi = (): Promise<IResponse> => {
  return request.get({ url: '/api/home/todaydisinfect' })
}
//最近7日消杀情况
export const getWeeklyUserActivityApi = (): Promise<IResponse> => {
  return request.get({ url: '/api/home/last7day' })
}
// 获取最新消杀记录
export const getRealreclistApi = (data): Promise<IResponse> => {
  return request.post({ url: '/api/home/realreclist', data })
}
