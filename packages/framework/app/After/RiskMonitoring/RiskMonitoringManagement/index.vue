<template>
  <component :is="renderTabs"></component>
</template>

<script lang="jsx" setup>
import { Tabs } from '@amix/components'
import RiskTracking from './RiskTracking.vue'
import RiskCustList from './RiskCustList.vue'
import AllRiskInfomation from './AllRiskInfomation.vue'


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
        tab="风险信息跟踪"
        key="Tab1"
      >
        <RiskTracking />
      </Tabs.TabPane>

      <Tabs.TabPane
        tab="监控客户名单"
        key="Tab2"
      >
        <RiskCustList />
      </Tabs.TabPane>

      <Tabs.TabPane
        tab="全量风险信息"
        key="Tab3"
      >
        <AllRiskInfomation />
      </Tabs.TabPane>


    </Tabs>
  )
}
</script>
