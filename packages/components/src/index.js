import Antd from 'ant-design-vue'
import * as components from './components'
import { cache } from '@amix/tools'

export * from './components'

function addComponents(key, component, componentMap) {
    if (!componentMap.has(key)) {
        componentMap.set(key, component)
    }
}

export default {
  install(app) {
    app.use(Antd)
    const componentMap = new Map();
    Object.keys(components).forEach(key => {
      const component = components[key]
      if (component.name) {
        if (component.name.indexOf('A') === 0) {
          addComponents(`Ro${component.name.substring(1, component.name.length)}`, component, componentMap)
        } else {
          addComponents(component.name, component, componentMap)
        }
        addComponents(key, component, componentMap)
      }
    });
    for (let [key, component] of componentMap) {
      app.component(key, component)
    }
    cache.setCache('registerdGlobalComponents',componentMap)
    const { Notify, Message, Modal, openModal, Menu, Radio, Button, EmebedButton, Input, Form,Tabs } = components
    app.config.globalProperties.$Notify = Notify
    app.config.globalProperties.$Message = Message
    app.config.globalProperties.$Modal = Modal
    app.config.globalProperties.$openModal = openModal
    app.component('MenuDivider', Menu.Divider)
    app.component('MenuItem', Menu.Item)
    app.component('MenuItemGroup', Menu.ItemGroup)
    app.component('SubMenu', Menu.SubMenu)
    app.component('RadioGroup', Radio.Group)
    app.component('RadioButton', Radio.Button)
    app.component('ButtonGroup', Button.Group)
    app.component('EmebedButtonGroup', EmebedButton.Group)
    app.component('InputSearch', Input.Search)
    app.component('InputTextArea', Input.TextArea)
    app.component('InputGroup', Input.Group)
    app.component('FormItem', Form.Item)
    app.component('TabPane',Tabs.TabPane)

  }
}
