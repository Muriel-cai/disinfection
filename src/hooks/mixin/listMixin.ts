import { inject } from 'vue'
/**
 * @description usePage 接收一个 opts 参数，返回列表所需数据
 * @param {Object} opts.screenData - 默认查询参数
 * @param {Array} opts.dateArr - 时间查询参数
 * @param {Function} opts.getListApi  - 获取列表数据的接口
 * @param {Function} opts.customQueryParameters  - 自定义查询参数
 * @param {Function} opts.getListFunc  - 执行完 getListFunc 成功后执行的逻辑有一个opts参数
 * @param {Function} opts.searchFunc  - 执行完 search 后执行的逻辑
 * @param {Function} opts.getPerPageFunc  - 执行完 getPerPage 后执行的逻辑
 * @param {Function} opts.getCurrentPageFunc  - 执行完 getCurrentPage 后执行的逻辑
 */
const getList = inject('getList')
export const usePage = (opts?: any) => {
  const {
    pageIndex = '',
    pageSize = ''
    // getListApi,
    // getListFunc = (opts: any) => {},
    // searchFunc = () => {},
    // getPerPageFunc = () => {},
    // getCurrentPageFunc = () => {}
  } = opts
  const pageChange = () => {
    pageIndex = pageIndex
    getList()
  }
  const pageSizeChange = (pageSize) => {
    pageSize = pageSize
    getList()
  }
  return {
    pageChange,
    pageSizeChange,
    getList
  }
}
