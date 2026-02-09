export type SearchVehicleType = {
  deptId?: number
  vehicleNo?: string
  customNo?: string
  pageIndex?: number
  pageSize?: number
}

export type VehicleType = {
  vehicleId?: number
  deptId?: number
  deptName?: string
  vehicleNo?: string
  vehicleModel?: string
  buyYear?: string
  status?: number
  createBy?: string
  createTime?: string
  updateBy?: string
  updateTime?: string
  customNo?: string
  deviceNo?: string
  vehicleType?: number
}
