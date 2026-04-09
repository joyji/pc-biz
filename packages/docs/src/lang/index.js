// 所有语言的出入口
// import * as en from './en'
import * as zhCN from './zh_CN'
// 全局赋值 方便后续取值
if (!window.lang) {
  window.lang = {}
}
// window.lang.en = en
window.lang.zh_CN = zhCN

export {
  // en,
  zhCN
}
