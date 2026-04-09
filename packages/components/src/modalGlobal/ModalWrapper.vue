<!--
 * @Author: xhan4
 * @Date: 2022-04-22 09:56:06
 * @LastEditTime: 2022-04-22 14:51:10
 * @LastEditors: xhan4
 * @Description: ModalWrapper
-->
<template>
  <component :is='_renderModalWrapper' />
</template>

<script setup lang="jsx">
import { Modal, Button, ConfigProvider, GlobalConfig } from '..'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import ModalBody from './ModalBody'
import { useDraggable } from '@vueuse/core';
import { getComponentLangData } from '../../utils/lang';
import { cache } from '@amix/tools'
const { proxy } = getCurrentInstance()
const _this = proxy
const props = defineProps({
  component: Object,
  params: Object,
  cb: Function,
  removeModal: Function,
  _close: Function,
})
const state = reactive({
  globalWidth: document.documentElement.clientWidth,
  globalHeight: document.documentElement.clientHeight,
  param: props.params
})
const modalTitleRef = ref(null);
const renderRef = ref(null)
const { x, y, isDragging } = useDraggable(modalTitleRef);
const startX = ref(0);
const startY = ref(0);
const startedDrag = ref(false);
const transformX = ref(0);
const transformY = ref(0);
const preTransformX = ref(0);
const preTransformY = ref(0);
const dragRect = ref({
  left: 0,
  right: 0,
  top: 0,
  bottom: 0,
});
watch([x, y], () => {
  if (!startedDrag.value) {
    startX.value = x.value;
    startY.value = y.value;
    const bodyRect = document.body.getBoundingClientRect();
    const titleRect = modalTitleRef.value.getBoundingClientRect();
    dragRect.value.right = bodyRect.width - titleRect.width;
    dragRect.value.bottom = bodyRect.height - titleRect.height;
    preTransformX.value = transformX.value;
    preTransformY.value = transformY.value;
  }
  startedDrag.value = true;
});
watch(isDragging, () => {
  if (!isDragging) {
    startedDrag.value = false;
  }
});
watchEffect(() => {
  if (startedDrag.value) {
    transformX.value =
      preTransformX.value +
      Math.min(Math.max(dragRect.value.left, x.value), dragRect.value.right) -
      startX.value;
    transformY.value =
      preTransformY.value +
      Math.min(Math.max(dragRect.value.top, y.value), dragRect.value.bottom) -
      startY.value;
    renderRef.value.style.transform = `translate(${transformX.value}px, ${transformY.value}px)`
  }
});
onMounted(() => {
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

const removeModal = () => {
  props?.removeModal()
  props?._close()
}

defineExpose({
  getCom: () => {
    return _this.modalContent.getCom()
  }
})

const _renderModalWrapper = () => {
  const theWidth = document.documentElement.clientWidth
  const dragTitle = state.param.title ? state.param.title : getComponentLangData().dialog
  const config = cache.getCache('configProperties') || {}
  return (
    <GlobalConfig config={config}>
      <ConfigProvider locale={zhCN}>
        <Modal
          modalRender={({ originVNode }) => { return <div ref={renderRef}>{originVNode}</div> }}
          keyboard={false}
          width={state.globalWidth}
          visible
          title={<div ref={modalTitleRef} style={{ width: '100%', cursor: 'move' }}>{dragTitle}</div>}
          destroyOnClose={true}
          maskClosable={false}
          footer={null}
          closable={false}
        // mask={false}
        >
          <div style={{ position: 'relative', bottom: '60px', left: `${theWidth} - 120px` }}>
            <Button onClick={props._close} icon="Icon-Btn-Delete3" type="primary" size="small" />
            <Button style={{ marginLeft: '5px' }} size="small" shape="circle" icon="Icon-Btn-Delete3"
              onClick={removeModal}
            />
          </div>
          <ModalBody ref={(instance) => _this.modalContent = instance} {...props} />
        </Modal>
      </ConfigProvider>
    </GlobalConfig>
  )
}
</script>

<style lang="less"></style>
