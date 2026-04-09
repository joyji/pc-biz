<template>
    <component :is="renderModalWrapper"></component>
</template>
<script setup lang="jsx">
import { createApp, getCurrentInstance, onUnmounted } from 'vue'
import Modal from './index.jsx'
import zhCN from 'ant-design-vue/es/locale/zh_CN'
import { ConfigProvider } from 'ant-design-vue'
import Button from '../button'
import ModalBody from './ModalBody.vue'
import { useDraggable } from '@vueuse/core';
import { getComponentLangData } from '../../utils/lang'
import { cache } from '@amix/tools'
import { resolveInnerComponent } from '../../utils/resolveComponent'
import DragImg from './style/drag.png'
import { debounce } from 'lodash-es'
const instance = getCurrentInstance()
const proxy = instance.proxy
let modalWrapperThis = {}
const _this = proxy
modalWrapperThis.flag = true
const props = defineProps({
  //宽度
  width: {
    type: String,
    default: '61.8%'
  },
  //最小宽度
  minWidth: {
    type: String,
    default: '480px'
  },
  //参数
  params: {
    type:Object
  },
  //关闭时调用方法
  _close: {
    type:Function
  },
  //确定时调用方法
  _handleOk: {
    type:Function
  },
  //组件
  component: {
    type:Object
  }
})
const state = reactive({
  width: props.width,
  minWidth: props.minWidth,
  cancelDisabled: false,
  cancelLoading: false,
  confirmDisabled: false,
  footerBtns: null,
  isShow: true,
})
const modalBodyRef = ref(null)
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
  if (isDragging) {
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
    renderRef.value.parentNode.style.transform = `translate(${transformX.value}px, ${transformY.value}px)`
  }
});

onMounted(() => {
  props.beforeFooterBtn && props.beforeFooterBtn(props.params)
})
onUnmounted(() => {
  modalWrapperThis.flag = false

})
const _resizeModal = () => {
  _setComWidth()
}
const _setComWidth = () => {
  if (modalWrapperThis.flag) {
    const modalWidth = document.documentElement.clientWidth;
    const dom = renderRef.value;
    state.width = Math.min(dom.scrollWidth, modalWidth)
  }
}
const _switchLoad = (flag) => {
  state.confirmLoading = flag
}

const _switchConfirm = (flag) => {
  state.confirmDisabled = flag
}

const _setFooterBtns = (flag) => {
  modalWrapperThis.footerBtns = createApp(flag)
  modalWrapperThis.footerBtns.mount(renderRef.value&&renderRef.value.querySelector('.ant-modal-footer'))
}

const _switchCancel = (flag) => {
  state.cancelDisabled = flag
}

const _getFooter = (param, confirmLoading, cancelDisabled, confirmDisabled) => {
  if (param.defaultButton) {
    return [<Button key="back"type="back" disabled={cancelDisabled} onClick={() => props._close && props._close()}>{param.cancelText || getComponentLangData().cancel}</Button>,
        <Button key="submit" type="primary" disabled={confirmDisabled} loading={confirmLoading} onClick={debounce(e => props._handleOk && props._handleOk(e, param, _switchLoad),1000,{leading:true,trailing:false})}>{param.okText || getComponentLangData().ok}</Button>]
  } else if (param.footer) {
    return param.footer.map(item => {
      return resolveInnerComponent(item)
    })
  }
  return null
}
const startDrag = (e)=>{
      // 标记为正在拖拽  
      modalWrapperThis.dragging = true;  
      //获取偏移量
      let style = window.getComputedStyle(renderRef.value.parentNode);
      const matrix = new DOMMatrixReadOnly(style.transform);

      // 初始化鼠标位置  
      modalWrapperThis.initialWidth =  renderRef.value.parentNode.clientWidth
      modalWrapperThis.initialHeight =  renderRef.value.parentNode.clientHeight
      modalWrapperThis.initialX = renderRef.value.parentNode.getBoundingClientRect().left+matrix.m41;  
      modalWrapperThis.initialY = renderRef.value.parentNode.getBoundingClientRect().top+matrix.m42; 
      // 阻止默认行为，防止拖动图片等情况  
      e.preventDefault();  
      // 添加全局事件监听器  
      document.addEventListener('mousemove', doDrag);  
      document.addEventListener('mouseup', stopDrag);  
}
const doDrag = (e) => {
  if (modalWrapperThis.dragging) {
    // 计算新的位置  
    let newX = modalWrapperThis.initialX - e.clientX;
    let newY =  e.clientY - modalWrapperThis.initialY;
    // 更新 div 的位置  
    renderRef.value.parentNode.style.width =modalWrapperThis.initialWidth+newX+'px';
    props.params.startDrag&&props.params.startDrag(renderRef.value,{width:modalWrapperThis.initialWidth+newX,height:newY})
  }
}
const stopDrag = () => {
  // 标记为拖拽结束  
  modalWrapperThis.dragging = false;

  // 移除事件监听器  
  document.removeEventListener('mousemove', doDrag);
  document.removeEventListener('mouseup',stopDrag);
}
  
const renderModalWrapper = () => {
  const config = cache.getCache('configProperties') || {}
  const footer = _getFooter(props.params, state.confirmLoading, state.cancelDisabled, state.confirmDisabled)
  if(props.params.allowDrag){
    footer.unshift(<img class={'ro-modal-bottom-drag'} src={DragImg} onMousedown={startDrag}/>)
  }
  const dragTitle = props.params.title ? props.params.title : ''
  const modalDom = <Modal
                wrapClassName={props.params.className}
                modalRender={({originVNode}) => {return <div ref={renderRef}>{originVNode}</div>}}
                switchLoad={_switchLoad}
                switchCancel={_switchCancel}
                switchConfirm={_switchConfirm}
                setFooterBtns={_setFooterBtns}
                closable={props.params.closable !== null || props.params.closable !== undefined ? props.params.closable : true}
                keyboard={false}
                width={props.params.width ? props.params.width : state.width}
                style={{ minWidth: props.params.minWidth || props.minWidth, top: props.params.top,...props.params.modalStyle}}
                mask={props.params.mask}
                open
                title={<div ref={modalTitleRef} class={'ro-modal-drag-title'}>{dragTitle}</div>}
                onCancel={() => props._close && props._close()}
                destroyOnClose = {true}
                maskClosable={false}
                footer={footer}
                bodyStyle={props.params && props.params.bodyStyle}
                getContainer={props.params &&props.params.getContainer}
            >
                <ModalBody params={props.params} resizeModal={_resizeModal} ref={modalBodyRef} _close={props._close} component={props.component} />
            </Modal>
  return (
      <GlobalConfig config={config}>
              <ConfigProvider locale={zhCN}>
                {modalDom}
              </ConfigProvider>
      </GlobalConfig>
  )
}
defineExpose({
  getCom () {
    return modalBodyRef.value && modalBodyRef.value.getCom()
  },
  setFooterBtns:_setFooterBtns,
  switchLoad:_switchLoad,
  switchConfirm:_switchConfirm,
  switchCancel:_switchCancel,
  getModal:()=> renderRef
})
</script>

<style lang="">

</style>
