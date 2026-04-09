<template>
  <component :is="renderModalBody"></component>
</template>
<script setup lang="jsx">
// import { listener } from "@amix/tools";
import { onUnmounted } from 'vue'
import { resolveInnerComponent } from '../../utils/resolveComponent'
const { _prefix } = inject('GLOBAL_CONFIG', {})
// const { addOnResize } = listener
const instance = getCurrentInstance()
const _this = instance.proxy
_this.flag = true
const modalBodyInstance = ref(null)
const state = reactive({
  height: 0

})
const props = defineProps({
  params: Object,
  footer: Object,
  resizeModal: Function,
  _close: Function,
  component: Object
})
onMounted(() => {
  // addOnResize(_setComHeight)
  // _setComHeight()
})

onUnmounted(() => {
  _this.flag = false
})

const _setComHeight = () => {
  // if (_this.flag) {
  //   const modalHeight = document.documentElement.clientHeight - (props.footer ? 300 : 250)
  //   const scorllHeight = instance.subTree.el.scrollHeight
  //   state.height = Math.min(modalHeight, scorllHeight)
  // }
}
provide('modalContext',{
  isModal:true,
  autoScroll:true,
  disabledContainer:true,
})
const renderModalBody = () => {
  const obj = {}
  for (const o in props.params) {
    if (o !== '' && o !== 'title' && o !== 'defaultButton' && o !=='className') {
      obj[o] = props.params[o]
    }
  }
  let Comp = resolveInnerComponent(props.component, {
    ...obj,
    ...props.component.props,
    ref: modalBodyInstance,
    resizeModal: props.resizeModal,
    onCancel: () => props._close(),
    isModal:true,
    autoScroll:true,
  });

  
  return (
    <div
      class={`${_prefix}-modal-com`}
      style={{ height: 'auto', minHeight: '100px', maxHeight: 'calc(100vh - 250px)', overflowY: 'auto' ,overflowX:'hidden',margin:'10px'}}
    >
      {Comp}
    </div>
  )
}
defineExpose({
  bodyElement: instance,
  getCom() {
    return modalBodyInstance.value
  }
})
</script>
<style lang="">

</style>
