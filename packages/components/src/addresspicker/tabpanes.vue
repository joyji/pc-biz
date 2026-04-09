<template>
   <component :is="renderTabPanes"/>
</template>
<script setup lang="jsx">
import { watch } from 'vue';
import { Tabs } from '../index'

const TabPane = Tabs.TabPane
const props = defineProps({
  activeKey: String,
  panes: Array,
  removeOnTab: Function,
  setActiveKey: Function
})

const state = reactive({
  activeKey: props.activeKey,
  panes: props.panes
})

watch(() => props.panes, (panes) => {
  state.panes = panes
}, { deep: true })

watch(() => props.activeKey, (activeKey) => {
  state.activeKey = activeKey
})

const handleTabChange = (activeKey) => {
  state.activeKey = activeKey
  props.setActiveKey?.(activeKey)
}
const handleOnEdit = (targetKey) => {
  props.removeOnTab && props.removeOnTab(targetKey)
}
const renderTabPanes = () => {
  return (
            <Tabs
                hideAdd
                onTabsChange={handleTabChange}
                onEdit={handleOnEdit}
                activeKey={state.activeKey}
                type='editable-card'
            >
                {
                    state.panes.map((pane) => {
                      return (
                            <TabPane tab={pane.title} key={pane.key} closable={pane.closable}>
                                {pane.content}
                            </TabPane>
                      )
                    })}
            </Tabs>
  )
}
</script>
<style lang="less">

</style>
