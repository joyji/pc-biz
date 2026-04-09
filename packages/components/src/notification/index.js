import {notification} from 'ant-design-vue'
import {getComponentLangData} from '../../utils/lang';

const isConfig = (obj) => {
  if(obj && obj.__v_isVNode){
		return false;
	}
  return typeof obj === 'object' &&
    Object.prototype.toString.call(obj).toLowerCase() === '[object object]' &&
    !obj.length
}
const isValidType = (obj) => {
  // 除对象外，如果传入的参数是vnode，数组，简单类型 都符合规范
  if (obj && obj.__v_isVNode || typeof obj !== 'object') {
    return true
  }
  if (obj && typeof obj === 'object' && Object.prototype.toString.call(obj) !== '[object Array]') {
    return false
  }
}
const notifyInvoke = (type, content, title, duration, style) => {
  let config = {}, notifyStyle;
  if (isConfig(content)) { //如果content是json表示它的是一config
    config = content;
  } else {
    config = {
      message: title,
      description: isValidType(content) ? content :
        (content instanceof Error ? content.toString() : getComponentLangData().incorrectParameterFormat),
      // description: content
    };
    if (duration >= 0) {
      config.duration = duration;
    }
    if (style) {
      config.style = style;
    }
  }
  if (!config.message) {
    config.message = getComponentLangData().promptInformation;
  }

  if (type === 'success') {
    notifyStyle = { background: '#EEF6F5', border: '1px solid #0FBDA0' };
    config.style = style ? { ...style, notifyStyle } : notifyStyle;
  } else if (type === 'error') {
    notifyStyle = { background: '#F9EBEB', border: '1px solid #F53D3D' };
    config.style = style ? { ...style, notifyStyle } : notifyStyle;
  } else if (type === 'info') {
    notifyStyle = { background: '#EAF0FB', border: '1px solid #337FFF' };
    config.style = style ? { ...style, notifyStyle } : notifyStyle;
  } else if (type === 'warn' || type === 'waring') {
    notifyStyle = { background: '#F9F4EB', border: '1px solid #FF9900' };
    config.style = style ? { ...style, notifyStyle } : notifyStyle;
  } else {
    notifyStyle = { border: 0 };
    config.style = style ? { ...style, notifyStyle } : notifyStyle;
  }

  return notification[type](config);

};

notification.config({
  top:'80px'
})
export const open = (content, title, duration, style) => notifyInvoke('open', content, title, duration, style)
export const success = (content, title, duration, style) => notifyInvoke('success', content, title, duration, style)
export const error = (content, title, duration, style) => notifyInvoke('error', content, title, duration, style)
export const info = (content, title, duration, style) => notifyInvoke('info', content, title, duration, style)
export const warning = (content, title, duration, style) => notifyInvoke('warning', content, title, duration, style)
export const warn = (content, title, duration, style) => notifyInvoke('warn', content, title, duration, style)
export const close = (key) => notification.close(key)
export const destroy = () => notification.destroy()
export const config = (options) => notification.config(options)
