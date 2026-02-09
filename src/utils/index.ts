// import type { Plugin } from 'vue'

/**
 *
 * @param component 需要注册的组件
 * @param alias 组件别名
 * @returns any
 */
export const withInstall = <T>(component: T, alias?: string) => {
  const comp = component as any
  comp.install = (app: any) => {
    app.component(comp.name || comp.displayName, component)
    if (alias) {
      app.config.globalProperties[alias] = component
    }
  }
  return component as T & Plugin
}

/**
 * @param str 需要转下划线的驼峰字符串
 * @returns 字符串下划线
 */
export const humpToUnderline = (str: string): string => {
  return str.replace(/([A-Z])/g, '-$1').toLowerCase()
}

/**
 * @param str 需要转驼峰的下划线字符串
 * @returns 字符串驼峰
 */
export const underlineToHump = (str: string): string => {
  if (!str) return ''
  return str.replace(/\-(\w)/g, (_, letter: string) => {
    return letter.toUpperCase()
  })
}

export const setCssVar = (prop: string, val: any, dom = document.documentElement) => {
  dom.style.setProperty(prop, val)
}

/**
 * 查找数组对象的某个下标
 * @param {Array} ary 查找的数组
 * @param {Functon} fn 判断的方法
 */
// eslint-disable-next-line
export const findIndex = <T = Recordable>(ary: Array<T>, fn: Fn): number => {
  if (ary.findIndex) {
    return ary.findIndex(fn)
  }
  let index = -1
  ary.some((item: T, i: number, ary: Array<T>) => {
    const ret: T = fn(item, i, ary)
    if (ret) {
      index = i
      return ret
    }
  })
  return index
}

export const trim = (str: string) => {
  return str.replace(/(^\s*)|(\s*$)/g, '')
}

/**
 * @param {Date | number | string} time 需要转换的时间
 * @param {String} fmt 需要转换的格式 如 yyyy-MM-dd、yyyy-MM-dd HH:mm:ss
 */
export function formatTime(time: Date | number | string, fmt: string) {
  if (!time) return ''
  else {
    const date = new Date(time)
    const o = {
      'M+': date.getMonth() + 1,
      'd+': date.getDate(),
      'H+': date.getHours(),
      'm+': date.getMinutes(),
      's+': date.getSeconds(),
      'q+': Math.floor((date.getMonth() + 3) / 3),
      S: date.getMilliseconds()
    }
    if (/(y+)/.test(fmt)) {
      fmt = fmt.replace(RegExp.$1, (date.getFullYear() + '').substr(4 - RegExp.$1.length))
    }
    for (const k in o) {
      if (new RegExp('(' + k + ')').test(fmt)) {
        fmt = fmt.replace(
          RegExp.$1,
          RegExp.$1.length === 1 ? o[k] : ('00' + o[k]).substr(('' + o[k]).length)
        )
      }
    }
    return fmt
  }
}

/**
 * 生成随机字符串
 */
export function toAnyString() {
  const str: string = 'xxxxx-xxxxx-4xxxx-yxxxx-xxxxx'.replace(/[xy]/g, (c: string) => {
    const r: number = (Math.random() * 16) | 0
    const v: number = c === 'x' ? r : (r & 0x3) | 0x8
    return v.toString()
  })
  return str
}

/**
 * 二分法计算最近的数组下标
 */
export function checkArray(arr, val) {
  let low = 0
  let high = arr.length - 1
  while (low <= high) {
    let mid = (low + high) / 2
    mid = Math.ceil(mid) //向上取整
    const guess = arr[mid]
    if (guess == val) {
      return mid
    } else if (guess > val) {
      high = mid - 1
    } else {
      low = mid + 1
    }
  }
  // console.log('low:', low, 'high:', high)
  return high
}

/**
 *随机生成多个颜色
 */
export function generateRandomColors(count: number) {
  const colors = []
  for (let i = 0; i < count; i++) {
    const r = Math.floor(Math.random() * 256) // 红色值
    const g = Math.floor(Math.random() * 256) // 绿色值
    const b = Math.floor(Math.random() * 256) // 蓝色值
    // const a = (Math.random() * 100).toFixed(2) // 透明度
    colors.push(`rgba(${r},${g},${b},${80}%)`)
  }
  return colors
}

export function formatTimes(time: number | string) {
  // console.log(time, '===item000')
  // return times
  if (time < 60) {
    return time + '秒'
  } else if (time < 3600 && time > 60) {
    return parseInt(time / 60) + '分' + parseInt(time % 60) + '秒'
  } else if (time > 3600) {
    const hours = parseInt(time / 3600)
    const minutes = parseInt((time % 3600) / 60)
    return hours + '小时' + minutes + '分' + parseInt(time % 60) + '秒'
  }
}
