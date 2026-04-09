<!--
 * @Author: xhan4
 * @Date: 2022-04-22 09:37:49
 * @LastEditTime: 2022-04-22 14:50:32
 * @LastEditors: xhan4
 * @Description: TheModalGlobal
-->
<template>
    <component :is='_renderModalGlobal'/>
</template>

<script setup lang="jsx">
import { Button } from '..'
import { createApp } from 'vue'
import ModalWrapper from './ModalWrapper'
import { getComponentLangData } from '../../utils/lang';

const props = defineProps({
  component: Object,
  params: Object,
  cb: Function,
  closeRoot: Function
})
const state = reactive({
  modalRender: true,
  theWidth: document.documentElement.clientWidth
})

onMounted(() => {
  window.addEventListener('resize', resize)
})

const resize = () => {
  state.theWidth = document.documentElement.clientWidth
}

onBeforeUnmount(() => {
  window.removeEventListener('resize', resize)
})
const modalGlobal = (component, params = {}, cb, removeModal) => {
  let modal = null
  let com = null
  let modalDom
  const maskDiv = document.createElement('div')
  document.body.appendChild(maskDiv)

  const _close = (flag) => {
    const { onCancel } = params
    !flag && onCancel && onCancel(modal, com)
    // 卸载vue节点
    modalglb.unmount()
    maskDiv.remove()
  }

  const _closeAll = () => {
    _close()
    removeModal()
  }

  const _getComInstance = () => {
    return com
  }
  const modalglb = createApp(<ModalWrapper />, {
    component, params, cb , removeModal: _closeAll, _close
  })
  modalDom = modalglb.mount(maskDiv)
  com = modalDom.getCom()
  modal = {
    close: _close,
    btn: {

    }
  }
  return modal
}

const openModalOnly = () => {
  modalGlobal(props.component, props.params, props.cb, removeModal)
}


const removeModal = () => {
  state.modalRender = false
  props?.closeRoot()
}

const _renderModalGlobal = () => {
  return (
    state.modalRender
      ? <div style={{ position: 'fixed', width: '100px', bottom: '30px', left: `${state.theWidth} - 100px` }}>
                    <div id = "maskOnly" style={{ paddingLeft: '10px', paddingTop: '10px', width: '80px', height: '60px', border: '1px solid #ccc' }}>
                        <Button onClick={openModalOnly} icon="Icon-Btn-Add3" type="primary" size="small"/>
                        <Button style={{ marginLeft: '5px' }} size="small" shape="circle" icon="Icon-Btn-Delete3"
                                onClick={removeModal}
                        />
                        <div >
                            &nbsp;{getComponentLangData().modalBox}
                        </div>
                    </div>
                </div>
      : null
  )
}
</script>

<style lang="less">

</style>
