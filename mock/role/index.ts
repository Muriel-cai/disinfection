import { config } from '@/config/axios/config'
import { MockMethod } from 'vite-plugin-mock'

const { result_code } = config

const timeout = 1000

const adminList = [
  {
    path: '/dashboard',
    component: '#',
    redirect: '/dashboard/analysis',
    name: 'Dashboard',
    meta: {
      title: 'router.dashboard',
      icon: 'ant-design:dashboard-filled',
      alwaysShow: true
    },
    children: [
      {
        path: 'analysis',
        component: 'views/Dashboard/Analysis',
        name: 'Analysis',
        meta: {
          title: 'router.analysis',
          noCache: true
        }
      },
      {
        path: 'workplace',
        component: 'views/Dashboard/Workplace',
        name: 'Workplace',
        meta: {
          title: 'router.workplace',
          noCache: true
        }
      }
    ]
  },
  {
    path: '/basedata',
    component: '#',
    redirect: '/basedata/studentinfo',
    name: 'BaseData',
    meta: {
      title: '基础数据',
      icon: 'ant-design:database-filled',
      alwaysShow: true
    },
    children: [
      {
        path: 'schoolterm',
        component: 'views/BaseData/SchoolTerm',
        name: 'SchoolTerm',
        meta: {
          title: '车辆管理',
          icon: 'ant-design:sliders-outlined'
        }
      },
      {
        path: 'gradeclass',
        component: 'views/BaseData/GradeClass',
        name: 'GradeClass',
        meta: {
          title: '消杀设备'
        }
      }
    ]
  },
  {
    path: '/systemman',
    component: '#',
    redirect: '/systemman/modfunc',
    name: 'SystemMan',
    meta: {
      title: '系统管理',
      icon: 'ant-design:control-filled',
      alwaysShow: true
    },
    children: [
      {
        path: 'modfunc',
        component: 'views/SystemMan/ModFunc',
        name: 'ModFunc',
        meta: {
          title: '菜单权限管理',
          noCache: false
        }
      },
      {
        path: 'menu',
        component: 'views/SystemMan/Menu',
        name: 'SystemManMenu',
        meta: {
          title: '菜单管理',
          noCache: false
        }
      },
      {
        path: 'roleman',
        component: 'views/SystemMan/RoleMan',
        name: 'RoleMan',
        meta: {
          title: '角色权限管理'
        }
      },
      {
        path: 'organizeman',
        component: 'views/SystemMan/OrganizeMan',
        name: 'OrganizeMan',
        meta: {
          title: '组织机构管理'
        }
      },
      {
        path: 'accountman',
        component: 'views/SystemMan/AccountMan',
        name: 'AccountMan',
        meta: {
          title: '账号管理'
        }
      },
      {
        path: 'logman',
        component: 'views/SystemMan/LogMan',
        name: 'LogMan',
        meta: {
          title: '日志信息'
        }
      }
    ]
  }
]

const testList: string[] = [
  '/dashboard',
  '/dashboard/analysis',
  '/dashboard/workplace',
  'external-link',
  'https://element-plus-admin-doc.cn/',
  '/guide',
  '/guide/index',
  '/components',
  '/components/form',
  '/components/form/default-form',
  '/components/form/use-form',
  '/components/form/ref-form',
  '/components/table',
  '/components/table/default-table',
  '/components/table/use-table',
  '/components/table/ref-table',
  '/components/editor-demo',
  '/components/editor-demo/editor',
  '/components/search',
  '/components/descriptions',
  '/components/image-viewer',
  '/components/dialog',
  '/components/icon',
  '/components/echart',
  '/components/count-to',
  '/components/qrcode',
  '/components/highlight',
  '/components/infotip',
  '/Components/InputPassword',
  '/Components/Sticky',
  '/hooks',
  '/hooks/useWatermark',
  '/hooks/useCrudSchemas',
  '/level',
  '/level/menu1',
  '/level/menu1/menu1-1',
  '/level/menu1/menu1-1/menu1-1-1',
  '/level/menu1/menu1-2',
  '/level/menu2',
  '/example',
  '/example/example-dialog',
  '/example/example-page',
  '/example/example-add',
  '/example/example-edit',
  '/example/example-detail',
  '/error',
  '/error/404-demo',
  '/error/403-demo',
  '/error/500-demo'
]

export default [
  // 列表接口
  {
    url: '/role/list',
    method: 'get',
    timeout,
    response: ({ query }) => {
      const { roleName } = query
      return {
        code: result_code,
        data: roleName === 'admin' ? adminList : testList
      }
    }
  }
] as MockMethod[]
