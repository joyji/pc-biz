<template>
  <component :is="renderTabs"></component>
</template>

<script lang="jsx" setup>
import { Tabs } from '@amix/components'

import QCCConfig from './QCCConfig.vue'
import HFWConfig from './HFWConfig.vue'
import ImportEventConfig from './ImportEventConfig.vue'

const _this = getCurrentInstance().proxy
const state = reactive({
  activeTabKey: 'Tab1'
})

const onTabChange = (key) => {
  state.activeTabKey = key
}

const renderTabs = () => {
  return (
    <Tabs defaultActiveKey="Tab1" onTabsChange={onTabChange} destroyInactiveTabPane={true}>
      <Tabs.TabPane
        tab="企查查风险配置"
        key="Tab1"
      >
        <QCCConfig />
      </Tabs.TabPane>

      <Tabs.TabPane
        tab="重大事项触发配置"
        key="Tab3"
      >
        <ImportEventConfig />
      </Tabs.TabPane>
    </Tabs>
  )
}
</script>
