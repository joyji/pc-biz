import { createApp } from 'vue'
import TheModalGlobal from './TheModalGlobal'
import { getComponentLangData } from '../../utils/lang'

const dataModalGlobal = (component, params = {}, cb) => {
  let modalApp, modalDiv
  const maskOnly = document.getElementById('maskOnly')
  if (maskOnly) {
    alert(getComponentLangData().globalModal)
    return
  }
  const closeRoot = () => {
    modalApp.unmount()
    modalDiv.remove()
  }
  modalDiv = document.createElement('div')
  document.body.appendChild(modalDiv)
  modalApp = createApp(TheModalGlobal, { component, params, cb, closeRoot })
  modalApp.mount(modalDiv)
 
}

export default dataModalGlobal
