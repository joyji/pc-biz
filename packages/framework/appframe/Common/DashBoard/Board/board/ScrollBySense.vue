<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import {DoubleLeftOutlined, DoubleRightOutlined} from '@ant-design/icons-vue'
import {listener} from '@amix/tools'

const {addResizeListenerForDom} = listener

const props = defineProps({
  styls: Object,
  children: {
    type: Array,
    default: () => []
  }
})

const state = reactive({
  isScroll: false,
  styls: null
})

const sbmoRef = ref(null)
const sbmoChildRef = ref(null)
const leftRef = ref(0)

const _this = getCurrentInstance().proxy

onMounted(() => {
  const removeResize = addResizeListenerForDom([sbmoRef.value, sbmoChildRef.value], getWInfos)
  onUnmounted(() => {
    removeResize()
  })
})

function getWInfos(a) {
  let ret = false;
  const diffW = parseInt(a[1].width - a[0].width);
  const _left = leftRef.value
  if (diffW > 1) {
    ret = true
  }
  if (diffW < 1) {
    ret = false
  }
  if (_left && (diffW + _left < 0)) {
    leftRef.value = diffW > 0 ? -diffW : 0
    state.styls = {left: leftRef.value}
  }
  state.isShow = ret
}

function handleMouseEnter(e) {
  e.stopPropagation()
  const sbmoInfo = sbmoRef.value.getBoundingClientRect()
  const sbmoInfoC = sbmoChildRef.value.getBoundingClientRect()
  const diffW = sbmoInfo.width - sbmoInfoC.width
  const tempLeft = parseInt(sbmoChildRef.value.style.left) || 0
  leftRef.value = tempLeft
  if (e.target.id === 'ScrollBySense-Right' && (tempLeft - diffW > 5)) {
    const _translateX = parseInt(diffW - tempLeft)
    state.styls = {left: tempLeft, transform: `translateX(${_translateX}px)`, transition: 'transform 1.5s ease'}
  }
  if (e.target.id === 'ScrollBySense-Left' && (tempLeft - diffW > 0)) {
    const _translateX = Math.abs(tempLeft)
    state.styls = {left: tempLeft, transform: `translateX(${_translateX}px)`, transition: 'transform 1.5s ease'}
  }
}

function onMouseLeave(e) {
  e.stopPropagation()
  const sbmoInfo = sbmoRef.value.getBoundingClientRect()
  const sbmoInfoC = sbmoChildRef.value.getBoundingClientRect()
  const diffW = sbmoInfo.width - sbmoInfoC.width
  const _left = e.target.id !== 'ScrollBySense-Left' ? parseInt(sbmoInfoC.x - sbmoInfo.x) < diffW ? diffW : parseInt(sbmoInfoC.x - sbmoInfo.x) : sbmoInfo.x - sbmoInfoC.x > 0 ? parseInt(sbmoInfoC.x - sbmoInfo.x) : 0
  leftRef.value = _left
  state.styls = {left: _left}
}

const render = () => {
  return (
      <div style={{...props.styls, display: 'flex'}}>
        <span id='ScrollBySense-Left' onMouseenter={handleMouseEnter} onMouseleave={onMouseLeave} style={{
          display: state.isScroll ? 'inline-block' : 'none',
          width: '20px',
          height: '80px',
          lineHeight: 6,
          textAlign: 'center'
        }}>
          <DoubleLeftOutlined/>
        </span>
        <div ref={sbmoRef} style={{
          position: 'relative',
          display: 'flex',
          alignSelf: 'flex-start',
          width: '100%',
          height: '81px',
          overflow: 'hidden'
        }}>
          <div ref={sbmoChildRef}
               style={{position: 'absolute', ...state.styls, top: '12px', display: 'flex', width: 'auto'}}>
            {_this.$slots.default && _this.$slots.default()}
          </div>
        </div>
        <span id='ScrollBySense-Right' onMouseenter={handleMouseEnter} onMouseleave={onMouseLeave} style={{
          display: state.isScroll ? 'inline-block' : 'none',
          width: '20px',
          height: '80px',
          lineHeight: 6,
          textAlign: 'center'
        }}>
          <DoubleRightOutlined/>
        </span>
      </div>
  )
}
</script>

<style lang="less">
@import "./index.less";
</style>
