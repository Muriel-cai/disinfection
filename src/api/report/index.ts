import request from '@/config/axios'
/**获取机构消杀统计报表 */
export const getDeptReportApi = (data): Promise<IResponse> => {
  return request.post({ url: 'api/report/deptreport', data })
}
/**获取机构消杀年报 */
export const getDeptYearApi = (data): Promise<IResponse> => {
  return request.post({ url: 'api/report/deptyearreport', data })
}
/**获取机构消杀月报 */
export const getDeptMonthApi = (data): Promise<IResponse> => {
  return request.post({ url: 'api/report/deptmonthreport', data })
}
/**获取机构消杀日报 */
export const getDeptDayApi = (data): Promise<IResponse> => {
  return request.post({ url: 'api/report/deptdayreport', data })
}
