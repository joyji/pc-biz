<template>
  <component :is="renderTabs"></component>
</template>

<script lang="jsx" setup>
import {Tabs} from '@amix/components'
import ContactsList from './ContactsList.vue'
import SignatoryContactsList from './SignatoryContactsList.vue'
const state = reactive({
  activeTabKey:'Tab1'
})

const onTabChange = (key) => {
  state.activeTabKey = key
}

const props = defineProps({
  param : Object
})

const renderTabs = () => {
  return (
      <Tabs defaultActiveKey="Tab1" onTabsChange={onTabChange} destroyInactiveTabPane={true}>
        <Tabs.TabPane tab="联系人信息" key="Tab1">
          <ContactsList param= {props.param} />
        </Tabs.TabPane>
        <Tabs.TabPane tab="签约人信息" key="Tab2">
          <SignatoryContactsList param= {props.param}/>
        </Tabs.TabPane>
      </Tabs>
  )
}
</script>
