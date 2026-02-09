import { DirectiveBinding } from 'vue'
// import { debounce } from 'lodash-es'

/**
 * table组件自适应hooks 用于table高度自适应
 * @param {string} id 表格ID
 * 1.需要在main.ts 中全局引用 需在directives、index.ts 中引入
 * 2.最外层元素需添加 relative ( 因为本代码中paginationBox 用的是相对定位 后期根据实际情况更改定位方式)
 * 3.备注table页的需给包裹分页的div添加class= paginationBox  其他页面分页不需要这个class
 * 4. 需高度自适应的元素添加 v-setTableHei 非table元素包裹块直接放在外层div上  table的直接放在ElTable上
 */

interface ExHTMLElement extends HTMLElement {
  resizeListener: EventListener
}

export default {
  mounted: (el: ExHTMLElement, binding: DirectiveBinding) => {
    el.resizeListener = () => {
      setHeight(el, binding)
    }
    setHeight(el, binding)
    window.addEventListener('resize', el.resizeListener)
  },
  unmounted(el: ExHTMLElement) {
    window.removeEventListener('resize', el.resizeListener)
  },
  updated(el: ExHTMLElement, binding: DirectiveBinding) {
    setHeight(el, binding)
  }
}

// set el-table height
const setHeight = (el: ExHTMLElement, binding: DirectiveBinding) => {
  // const top = el.offsetTop + 90
  const top = el.getBoundingClientRect().top
  const bottom = binding?.value?.bottom || 55
  const pageHeight = window.innerHeight
  const height = `calc(100vh - ${top + bottom}px)`
  // console.log('pageHeight:', pageHeight, 'top:', top, 'bottom:', bottom)
  el.style.height = height
  // el.style.overflowY = 'auto' // 新增加
}
