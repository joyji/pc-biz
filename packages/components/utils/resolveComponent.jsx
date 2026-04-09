import { h, resolveComponent } from 'vue'
import { cache } from '@amix/tools';

function isHtmlElement(str) {
  const htmlElementRegex = /^[a-z]+(?:-[a-z]+)*$/;
  return htmlElementRegex.test(str);
}

const loop = (component) => {
  let Comp;
  try {
    let type = typeof component?.type === 'object' ? component.type?.name : component?.type;
    if (!type) return component;
    if(isHtmlElement(type)){
      Comp = component;
    }else{
      const componentMap = cache.getCache('registerGlobalComponents') || new Map()
      Comp = componentMap.has(type) ? resolveComponent(type) : component
    }
  } catch (error) {
    // console.log(error)
    Comp = component
  }
  return Comp
}

export const resolveInnerComponent = (component, properties = {}) => {
  if (!component) return
  if (typeof component !== 'object') return component
  if (Array.isArray(component)) {
    let arr = []
    for (let i = 0; i < component.length; i++) {
      if (!component[i]?.__v_isVNode) {
        arr.push(component)
      } else {
        const mergeProperties = component[i].props ? {...properties, ...component[i].props} : properties
        arr.push(h(loop(component[i]), { ...mergeProperties }, resolveInnerComponent(component[i].children)))
      }
    }
    return arr
  } else {
    if (!component?.__v_isVNode) { // 插槽
      return component
    }
    properties = component.props ? {...properties, ...component.props} : properties
    return h(loop(component), { ...properties }, resolveInnerComponent(component.children))
  }
}
