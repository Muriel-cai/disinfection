import request from '@/config/axios'

export const getDisinfectionLogListApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/disinfection/getlist', data })
}
/**
 * 导出消杀记录
 *
 */
export const exportdatatDisinfApi = (data: any): Promise<IResponse> => {
  return request.post({ url: '/api/disinfection/exportdata', data })
}
