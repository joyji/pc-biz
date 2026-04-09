<template>
    <component :is="_renderTabsPicker"/>
</template>

<script setup lang="jsx">
import { watch } from 'vue';
import TabPanel from './lib/TabPanel'
import classnames from 'classnames';

const COMPONENT_NAME = 'RoTabsPicker'
defineOptions({
  name: COMPONENT_NAME
})

const { _prefix } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  defaultActived: String,
  options: {
    type: Array,
    default: () => []
  }
})

const _getDefaultActived = (props) => {
  return props.defaultActived || (props.options.length && props.options[0].key) || null
}
const _getTabPanel = (props) => {
  if (!props.options.length) {
    return []
  }
  return props.options.map((item) => {
    return { key: item.key, title: item.title }
  })
}
const _getTabContent = (props) => {
  if (!props.options.length) {
    return []
  }
  return props.options.map((item) => {
    return { key: item.key, content: item.content }
  })
}
const state = reactive({
  actived: null,
  defaultActived: _getDefaultActived(props),
  options: props.options || [],
  optionsPanel: _getTabPanel(props),
  optionsContent: _getTabContent(props)
})

watch(() => props.options, (options) => {
  state.defaultActived = _getDefaultActived(props)
  state.options = options
  state.optionsPanel = _getTabPanel(props)
  state.optionsContent = _getTabContent(props)
}, { deep: true })

const _handleChangeTabs = (activedKey) => {
  state.actived = activedKey
}
const _renderTabsPicker = () => {
  const curActived = state.actived || state.defaultActived
  return (
            <div class={`${_prefix}-tabspicker`}>
                <div class={`${_prefix}-tabspicker-header`}>
                    <TabPanel
                        activeKey={curActived}
                        panels={state.optionsPanel}
                        switchTabs={_handleChangeTabs}
                    />
                </div>
                <div class={`${_prefix}-tabspicker-body`}>
                    {state.options?.map((item) => {
                      return (
                            <div
                                key={item.key}
                                class={classnames({
                                  [`${_prefix}-tabspicker-body-block`]: true,
                                  [`${_prefix}-tabspicker-body-${curActived === item.key}`]: true
                                })}
                            >
                                {item.content}
                            </div>
                      )
                    })}
                </div>
            </div>
  )
}
</script>

<style lang="less">
@import url('./style/index.less');
</style>
