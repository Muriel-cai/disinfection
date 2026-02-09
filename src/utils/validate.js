/**
 * Created by PanJiaChen on 16/11/18.
 */

/**
 * @param {string} path
 * @returns {Boolean}
 */
export function isExternal(path) {
  return /^(https?:|mailto:|tel:)/.test(path)
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validUsername(str) {
  const valid_map = ['admin', 'editor']
  return valid_map.indexOf(str.trim()) >= 0
}

/**
 * @param {string} str
 * @returns {Boolean}
 */
export function validPassword(str) {
  console.log(str, 'validPassword')
  const reg1 = new RegExp(/^[0-9A-Za-z]+$/)
  const reg2 = new RegExp(/[A-Za-z].*[0-9]|[0-9].*[A-Za-z]/)
  if (str == null || str.length < 6) {
    return false
  }
  if (reg2.test(str) && reg1.test(str)) {
    return true
  } else {
    return false
  }

  // return valid_map.indexOf(str.trim()) >= 0
}
/**
 * @param {number} str
 * @returns {Boolean}
 */
export function validphone(str) {
  const phoneReg = /^[1][3,4,5,7,8][0-9]{9}$/
  return phoneReg.test(str)

  // return valid_map.indexOf(str.trim()) >= 0
}
