import request from '@/config/axios'
import type { SearchMenuType } from './types'
/**获取系统菜单信息 */
export const getSysMenuList = (data: SearchMenuType): Promise<IResponse> => {
  return request.post({ url: '/api/menu/menulist', data })
}
/**添加菜单信息 */
export const addSysMenuApi = (data: SearchMenuType): Promise<IResponse> => {
  return request.post({ url: '/api/menu/add', data })
}
/**修改菜单信息 */
export const updateSysMenuApi = (data: SearchMenuType): Promise<IResponse> => {
  return request.post({ url: '/api/menu/update', data })
}
/**删除菜单信息 */
export const deleteSysMenuApi = (data: SearchMenuType): Promise<IResponse> => {
  return request.post({ url: '/api/menu/delete', data })
}
