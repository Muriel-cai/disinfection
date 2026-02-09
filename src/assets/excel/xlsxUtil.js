import * as XLSX from 'xlsx'
import axios from 'axios'
// 文件转xlsx
export const file2Xce = (file) => {
  return new Promise(function (resolve, reject) {
    const reader = new FileReader()
    reader.onload = function (e) {
      const data = e.target.result
      let wb = XLSX.read(data, {
        type: 'binary'
      })
      const result = []
      wb.SheetNames.forEach((sheetName) => {
        result.push({
          sheetName: sheetName,
          sheet: XLSX.utils.sheet_to_json(wb.Sheets[sheetName])
        })
      })
      resolve(result)
    }
    reader.readAsBinaryString(file)
  })
}

export const readFile = (file) => {
  return new Promise((resolve) => {
    let reader = new FileReader()
    reader.readAsBinaryString(file)
    reader.onload = (ev) => {
      resolve(ev.target.result)
    }
  })
}

export const downloadTemplate = (file, name) => {
  axios
    .get(file, {
      responseType: 'blob' //重要
    })
    .then((response) => {
      console.log(response, '==response')
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      let fname = name
      link.href = url
      link.setAttribute('download', fname)
      document.body.appendChild(link)
      link.click()
    })
}
/**
 * json :数据
 * name： 文件名称
 * titleArr： 表头
 * sheetName：
 */
export const exportExcel = (json, name, titleArr, sheetName) => {
  /* convert state to workbook */
  var data = []
  var keyArray = []
  const getLength = function (obj) {
    var count = 0
    for (var i in obj) {
      if (obj.hasOwnProperty(i)) {
        count++
      }
    }
    return count
  }
  for (const key1 in json) {
    if (json.hasOwnProperty(key1)) {
      const element = json[key1]
      var rowDataArray = []
      for (const key2 in element) {
        if (element.hasOwnProperty(key2)) {
          const element2 = element[key2]
          rowDataArray.push(element2)
          if (keyArray.length < getLength(element)) {
            keyArray.push(key2)
          }
        }
      }
      data.push(rowDataArray)
    }
  }
  // keyArray为英文字段表头
  data.splice(0, 0, keyArray, titleArr)
  console.log('data', data)
  const ws = XLSX.utils.aoa_to_sheet(data)
  const wb = XLSX.utils.book_new()
  // 此处隐藏英文字段表头
  var wsrows = [{ hidden: true }]
  ws['!rows'] = wsrows // ws - worksheet
  XLSX.utils.book_append_sheet(wb, ws, sheetName)
  /* generate file and send to client */
  XLSX.writeFile(wb, name + '.xlsx')
}
// export const readerData = (rawFile) => {
//   return new Promise((resolve, reject) => {
//     const reader = new FileReader()
//     reader.onload = (e) => {
//       const data = e.target.result
//       // console.log(XLSX)
//       const workbook = XLSX.read(data, { type: 'array' })
//       console.log(workbook)
//       const firstSheetName = workbook.SheetNames[0]
//       const worksheet = workbook.Sheets[firstSheetName]
//       const header = this.getHeaderRow(worksheet)
//       const results = XLSX.utils.sheet_to_json(worksheet)
//       // 7- 在这一步，确认数据已经处理完成  跳转到新的方法generateData（）中，并且把处理完的数据{ header, results } 解构后传给这个方法
//       this.generateData({ header, results })
//       this.loading = false
//       resolve()
//     }
//     reader.readAsArrayBuffer(rawFile)
//   })
// }
export default { file2Xce, readFile, downloadTemplate, exportExcel }
