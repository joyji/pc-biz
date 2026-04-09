<template>
    <component :is="render"></component>
</template>
<script setup lang="jsx">
import { getCurrentInstance } from 'vue'

const COMPONENT_NAME = 'RoResizeable'
defineOptions({
  name: COMPONENT_NAME
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy
let resizeableThis = {}
const instance = getCurrentInstance()
const props = defineProps({
  onResize: Function,
  children: Array
})

const _onMouseDown = (event) => {
  resizeableThis.moveUp = false
  const downX = event.clientX
  const rect = instance.subTree.el.getBoundingClientRect()
  const offWidth = parseFloat(rect.width) || 0
  document.onmousemove = (e) => {
    if (!resizeableThis.moveUp) {
      props.onResize && props.onResize({ width: offWidth - (downX - e.clientX) })
      // instance.subTree.el.style.width = `${offWidth - (downX - e.clientX)}px`;
    } else {
      document.onmousemove = null
    }
  }
  document.onmouseup = () => {
    resizeableThis.moveUp = true
  }
}
const render = () => {
  return (h('th', {
    className: `${_prefix}-resizeable-container`
  }, [props.children,
    h(
      'span', {
        className: `${_prefix}-resizeable-container-handler'`,
        onMousedown: _onMouseDown
      }
    )]))
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
