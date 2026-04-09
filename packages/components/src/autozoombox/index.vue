<template>
    <component :is="_renderAutoZoomBox"/>
</template>
<script setup lang="jsx">
const COMPONENT_NAME = 'RoAutoZoomBox'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  minHeight: {
    type: Number,
    default: 0
  },
  minWidth: {
    type: Number,
    default: 0
  },
  style: Object
})
const { proxy } = getCurrentInstance()
const _this = proxy
const divRef = ref(null)

const floorDouble = (num, percision) => {
  const temp = Math.pow(10, percision)
  return Math.floor(num * temp) / temp
}

const _renderAutoZoomBox = () => {
  let transformScale = 1
  let width
  let height = '100%'
  // 计算缩放比例
  if (props.minHeight || props.minWidth) {
    if (divRef.value?.offsetWidth < props.minWidth || divRef.value?.offsetHeight < props.minHeight) {
      let widthScale = 1
      let heightScale = 1
      if (divRef.value?.offsetWidth < props.minWidth) {
        widthScale = floorDouble((divRef.value?.offsetWidth) / props.minWidth, 3) - 0.002
      }
      if (divRef.value?.offsetHeight < props.minHeight) {
        heightScale = floorDouble((divRef.value?.offsetHeight) / props.minHeight, 3) - 0.002
      }
      if (widthScale < heightScale) {
        transformScale = widthScale
        width = props.minWidth
        height = floorDouble(divRef.value?.offsetHeight / (transformScale + 0.01), 2)
      } else {
        transformScale = heightScale
        height = props.minHeight
        width = floorDouble(divRef.value?.offsetWidth / (transformScale + 0.01), 2)
      }
    }
    if (transformScale < 0) {
      transformScale = 1
    }
    if (width <= 0) {
      width = undefined
    }
  }
  return (
            <div class={'auto-zoom-box'}
                ref={(ref) => {
                  divRef.value = ref
                }}
                style={{
                  // background: 'white',
                  ...(props.style || {})
                }}>
                <div style={{ transform: `scale(${transformScale})`, transformOrigin: '0 0', width, height }}>
                    {_this.$slots.default && _this.$slots.default()}
                </div>
            </div>
  )
}
</script>

<style lang="less">
  @import url('./style/index.less');
</style>
