import { message } from 'ant-design-vue'
import {h} from 'vue'
import Icon from '../icon'
import './style/index.less'

const success = (content, duration, onClose) => {
  message.success(content, duration, onClose)
}
const error = (content, duration, onClose) => {
  if(content&&/[a-zA-Z]/g.test(content)){
    message.error({content, duration, onClose,icon:h(Icon,{type:'gy-error'})})

  }else{
  message.warn({content, duration, onClose})
  }
}
const info = (content, duration, onClose) => {
  message.info(content, duration, onClose)
}
const warning = (content, duration, onClose) => {
  message.warning(content, duration, onClose)
}
const warn = (content, duration, onClose) => {
  message.warn(content, duration, onClose)
}
const loading = (content, duration, onClose) => {
  message.loading(content, duration, onClose)
}
const config = (options) => {
  message.config(options)
}
const destroy = () => {
  message.destroy()
}
export {
  success,
  error,
  info,
  warning,
  warn,
  loading,
  config,
  destroy
}
