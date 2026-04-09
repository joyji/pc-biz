<template>
  <component :is='_renderModalBody' />
</template>

<script setup lang="jsx">
import { resolveInnerComponent } from '../../utils/resolveComponent';
const { proxy } = getCurrentInstance()
const _this = proxy
_this.flag = true
const contentRef = ref(null)
const props = defineProps({
  params: Object,
  resizeModal: Function,
  _close: Function,
  component: Object,
  cb: Function
})
const state = reactive({
  param: props.params,
  globalWidth: document.documentElement.clientWidth,
  globalHeight: document.documentElement.clientHeight
})

onMounted(() => {
  props.cb && props.cb(contentRef.value)
  window.addEventListener('resize', resizeModalWrapper)
})

const resizeModalWrapper = () => {
  state.globalWidth = document.documentElement.clientWidth
  state.globalHeight = document.documentElement.clientHeight
}

onBeforeUnmount(() => {
  _this.flag = false
  window.removeEventListener('resize', resizeModalWrapper)
})

defineExpose({
  getCom() {
    return _this.modalBodyInstance
  }
})

const _renderModalBody = () => {
  const obj = {}
  for (const o in state.param) {
    if (o !== '' || o !== 'title' || o !== 'defaultButton') {
      obj[o] = state.param[o]
    }
  }
  let Comp = resolveInnerComponent(props.component, {
    ref: instance => _this.modalBodyInstance = instance,
    resizeModal: props.resizeModal,
    onCancel: props._close,
    ...obj
  })
  // delete param.defaultButton;
  // delete param.title;
  return (
    <div style={{ width: state.globalWidth, height: `${state.globalHeight} - 228px`, overflow: 'auto' }} ref={contentRef}>
      {Comp}
    </div>
  )
}
</script>

<style lang="less"></style>
