import type { App } from 'vue'
import { setupPermissionDirective } from './permission/hasPermi'
import setTableHei from './table/setTableHei'
/**
 * 导出指令：v-xxx
 * @methods hasPermi 按钮权限，用法: v-hasPermi
 */
export const setupPermission = (app: App<Element>) => {
  setupPermissionDirective(app)
}
export const setTableHeis = (app: App<Element>) => {
  app.directive('setTableHei', setTableHei)
}
