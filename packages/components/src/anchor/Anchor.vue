<template>
   <component :is="_renderAnchor" />
</template>
<script setup lang="jsx">
import {listener} from "@amix/tools";

const COMPONENT_NAME = 'RoAnchor'
defineOptions({
  name: COMPONENT_NAME
})

const { _prefix } = inject('GLOBAL_CONFIG', {})
const {addEventListener, removeEventListener} = listener;

const { proxy } = getCurrentInstance()
const _this = proxy
let anchorThis = {}
anchorThis.id = Math.uuid()
anchorThis.linkids = []
anchorThis.domids = []
anchorThis.doms = []
anchorThis.links = []
onMounted(
  () => {
    addEventListener(document, 'mousewheel', _scrollFunc)
  }
)
onUpdated(
  () => {
    anchorThis.doms = anchorThis.domids.map((dom) => {
      const tempDom = document.getElementById(dom)
      return ({ id: dom, dom: tempDom })
    })
    // 获取导航条的位置
    anchorThis.links = anchorThis.linkids.map((link) => {
      const dom = document.getElementById(link)
      return ({ id: link, dom })
    })
  }
)

onBeforeUnmount(
  () => {
    removeEventListener(document, 'mousewheel', _scrollFunc)
  }
)
const _scrollFunc = (e) => {
  anchorThis.doms.forEach((item, index) => {
    if (index === 0) {
      console.log(item.dom.getBoundingClientRect().top)
    }
  })
  // console.log(e.deltaY);
}
const _renderAnchor = () => {
  return (<div class={`${_prefix}-anchor`}>
      <div class={`${_prefix}-anchor-line`}>
        <span class={`${_prefix}-anchor-line-ball`}>{}</span>
      </div>
      <div class={`${_prefix}-anchor-links`}>{
        (_this.$slots.default?.() ?? []).map((child) => {
          const linkId = `${anchorThis.id}-${child.props.id}`
          if (!anchorThis.domids.includes(child.props.id)) {
            anchorThis.domids.push(child.props.id)
          }
          if (!anchorThis.linkids.includes(linkId)) {
            anchorThis.linkids.push(linkId)
          }
          return h(child, { id: linkId })
        })
      }</div>
    </div>)
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
