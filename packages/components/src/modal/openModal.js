import { createApp } from 'vue'
import ModalWrapper from './ModalWrapper.vue'
import configApp from '../../../framework/src/configApp'

const openModal = (component, params = {}, cb) => {
  let modal = null
  let com = null
  let modalApp = null
  const maskDiv = document.createElement('div')
  document.body.appendChild(maskDiv)

  const _close = (flag) => {
    const { onCancel } = params
    com = maskCom.getCom()
    !flag && onCancel && onCancel(modal, com)
    // 卸载vue节点
    maskDiv.remove()
    modalApp.unmount()
  }
  const _setDisabled = (flag) => {
    maskCom && maskCom.switchLoad(flag)
  }
  const _setConfirmDisabled = (flag) => {
    maskCom && maskCom.switchConfirm(flag)
  }
  const _setCancelDisabled = (flag) => {
    maskCom && maskCom.switchCancel(flag)
  }
  const _setFooterBtn = (flag) => {
    maskCom && maskCom.setFooterBtns(flag)
  }
  const _getComInstance = () => {
    com = maskCom.getCom()
    return com
  }
  const beforeFooterBtn = (param) => {
    param.beforeFooterBtn && param.beforeFooterBtn({
      setConfirmDisabled: _setConfirmDisabled,
      setCancelDisabled: _setCancelDisabled,
      getComInstance: _getComInstance
    })
  }
  const _handleOk = (e, param, cd) => {
    cd && cd(true)
    const { onOk } = param
    com = maskCom.getCom()
    onOk && onOk(modal, com, {
      setDisabled: _setDisabled,
      setLoading: _setDisabled,
      setCancelBtn: _setCancelDisabled
    })
  }
  modalApp = createApp(ModalWrapper, {
    params, _close, component, _handleOk
  })
  configApp(modalApp)
  const maskCom = modalApp.mount(maskDiv)
  modal = {
    close: _close,
    btn: {
      setDisabled: _setDisabled,
      setLoading: _setDisabled,
      setCancelBtn: _setCancelDisabled,
      setFooterBtn: _setFooterBtn
    },
    getInstance: _getComInstance
  }
  return modal
}
export default openModal
