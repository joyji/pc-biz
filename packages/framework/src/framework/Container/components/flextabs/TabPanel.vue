<!--
 * @Author: rhuang
 * @Date: 2022-03-31 09:33:12
 * @LastEditTime: 2022-04-28 15:36:26
 * @LastEditors: xhan4
 * @Description:TabPanel
-->
<template>
  <component :is='render'></component>
</template>
<script lang='jsx' setup>
import {Icon, Tooltip} from "@amix/components"
import config from '@/lib/config'
import {reactive} from 'vue'

defineOptions({
  name: 'TabPanel'
})

const pageStyle = config.surface.defaultOptions.pageStyle
const props = defineProps({
  tabItem: Object,
  className: String,
  clickTab: Function,
  deleteTab: Function,
  clickColor: {
    type: String,
    default: '#FFFFFF'
  },
  onMouseOver: Function,
  onMouseOut: Function,
  endTabFlag: Boolean
})
const state = reactive({
  showCloseIcon: true
})
const render = () => {
  return (
      <li
          class={`list-item${pageStyle} ${props.className}`}
          style={{background: props.clickColor}}
          onClick={() => props.clickTab(props.tabItem)}
          key={props.tabItem.__id}
          onMouseover={() => {
            state.showCloseIcon = false
            props.onMouseOver(props.tabItem)
          }}
          onMouseout={() => {
            state.showCloseIcon = true
            props.onMouseOut(props.tabItem)
          }}
      >
        <Tooltip placement='bottom' title={props.tabItem.name} mouseEnterDelay={0.5}>
        <span
            style={{cursor: 'pointer'}}
            key={`span ${props.tabItem.__id}`}
        >
            {props.tabItem.name}
        </span>
        </Tooltip>
        <Icon
            type='close'
            style={{
              display: state.showCloseIcon ? 'none' : '',
              color: state.showCloseIcon ? '#ccc' : '#fff',
              fontSize: '17px'
            }}
            class='close'
            onClick={e => props.deleteTab(e, props.tabItem)}
        />
      </li>)
}

</script>
<style lang='less'>
@import url("./style/index.less");
</style>
