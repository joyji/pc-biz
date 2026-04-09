<template>
  <component :is="render"></component>
</template>
<script setup lang="jsx">
import {Tabs} from 'ant-design-vue'
import {getPermissions} from '@/lib/permissions';
import {eventBus, objectFuncs} from "@amix/tools"
import TabPane from './TabPane.vue';
import { onUnmounted } from 'vue';

const {_prefix} = inject('GLOBAL_CONFIG', {})

const COMPONENT_NAME = 'RoTabs'
defineOptions({
  name: COMPONENT_NAME
})
const ATabs = Tabs.TabPane
const {tabType} = inject('GLOBAL_CONFIG', {})
const {filterProps} = objectFuncs
const props = defineProps({
  //TabPane中tab的属性值
  tabName: {
    type: String,
    default: 'tab'
  },
  //TabPane中key的属性值
  keyName: {
    type: String,
    default: 'key'
  },
  //TabPane中content的属性值
  compName: {
    type: String,
    default: 'content'
  },
  //用于计算tabPanel内容区域的高度
  offsetTop: {
    type: Number,
    default: 0
  },
  //标签项
  options: {
    type: Array,
    default: () => []
  },
  //当前激活 tab 面板的 key
  activeKey: {
    type: String
  },
  //初始化选中面板的 key，如果没有设置 activeKey
  defaultActiveKey: {
    type: String
  },
  //组件加载完成回调函数
  didMount: {
    type: Function
  },
  destroyInactiveTabPane:{
    type:Boolean,
    default:false
  },
  //是否强制更新
  forceRender: {
    type: Boolean,
    default: false
  },
  //是否允许关闭tab
  closable: {
    type: Boolean,
    default: true
  },
  //tabs改变时回调函数
  onTabsChange: {
    type: Function
  },
  //页签位置，可选值有 top right bottom left
  tabPosition: {
    type: String
  },
  //页签的基本样式，可选 line、card editable-card 类型
  type: {
    type: String,
    default: 'line'
  },
  children: {
    type: [Object, Array]
  }
})
const _this = getCurrentInstance().proxy
const state = reactive({
  disabledKeys: [],
  height: '',
  options: props.options,
  activeKey: props.activeKey || props.defaultActiveKey
})

onMounted(() => {
  props.didMount && props.didMount({setDisable})
  if (props.offsetTop) {
    calcHeight()
    eventBus.on('WidthChange', calcHeight)
  }
})
watch(() => props.options, (newOptions, oldOptions) => {
  state.options = newOptions
}, {deep: true})
watch(() => props.activeKey, (newActiveKey, oldActiveKey) => {
  if (newActiveKey !== oldActiveKey) {
    const enabledOptions = state.options.filter(item => !state.disabledKeys.includes(item.key))
    state.activeKey = newActiveKey ?? state.defaultActiveKey ?? enabledOptions[0]?.key ?? []
  }
})
onUnmounted(() => {
  if (props.offsetTop) {
    eventBus.off('WidthChange', calcHeight)
  }
  Object.keys(state).map(i=>{
    state[i] = null;
  })
})

const setDisable = (values) => {
  state.disabledKeys = Array.isArray(values) ? values : [values]
}
const calcHeight = () => {
  state.height = `${document.documentElement.clientHeight - props.offsetTop}px`
}
const _renderTabPane = () => {
  return state.options && state.options.filter(item=>{
      if(item.permissionCode){
      return getPermissions(item.permissionCode)
      }
      if(item.props&&item.props.permissionCode){
        return getPermissions(item.props.permissionCode)
      }else{
        return true
      } 
    }).map((item, index) => {
    if (item instanceof Object) {
      const retDisabled = state.disabledKeys.includes(item[props.keyName])
      return (
          <TabPane
              paneKey={item[props.keyName]}
              style={{height: state.height, ...(item.style || {})}}
              tab={item[props.tabName]}
              key={item[props.keyName]}
              forceRender={props.forceRender}
              closable={props.closable}
              disabled={retDisabled}
          >
            {item[props.compName] instanceof Object
                ? h(item[props.compName],{
                  ...item[props.compName].props,
                  setActiveTab: _setActiveTab
                })
                : item[props.compName]}
          </TabPane>
      )
    }
    return (
        <ATabs tab={index} key={`ATabs-${index}`}>
          {item}
        </ATabs>
    )
  })
}
const handleChange = (activeKey) => {
  props.onTabsChange && props.onTabsChange(activeKey)
  state.activeKey = activeKey
}

const _setActiveTab = (key) => {
  state.activeKey = key
}

const renderTabPane = () =>{
  if(_this.$slots.default){
    return _this.$slots.default().filter(item=>{
      if(item.props&&item.props.permissionCode){
        return getPermissions(item.props.permissionCode)
      }else{
        return true
      }
    })
  }else{
   return _renderTabPane()
  }
}

/* eslint-disable */
const render = () => {
  const tabType = !props.type ? tabType : props.type;
  const temp = ['tabName', 'keyName', 'compName', 'offsetTop', 'onTabsChange', 'didMount', 'options', 'forceUpdate', 'forceRender'];
  if (!props.children) temp.push('children');
  const comProps = filterProps(props, temp);
  const result = {
    ...comProps,
    type: tabType,
    prefixCls: tabType === 'border-card' ? 'ro-tabs' : 'ant-tabs'
  };
  const attrs = useAttrs()
  return (
      <Tabs
          {...attrs}
          {...result}

          onChange={handleChange}
          activeKey={state.activeKey}
          id={`${_prefix}-tabs`}
          size={"small"}
      >
      {renderTabPane()}
        
      </Tabs>
  );
}

</script>
<style lang="less">
@import url("./style/index.less");
</style>
