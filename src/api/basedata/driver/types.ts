export type SearchDriverType = {
  deptId?: number
  drivername?: string
  phone?: string
  staffNo?: string //员工编号
  pageIndex?: number
  pageSize?: number
}
export type DriverType = {
  driverId?: number
  status?: number
  driverName?: string
  sex?: string
  deptId?: number
  staffNo?: string
  phone?: string
  loginAcct?: string
  loginPwd?: string
  remark?: string
  Password?: string
}
export type ImportType = {
  deptid?: number
  datalist?: any
}
