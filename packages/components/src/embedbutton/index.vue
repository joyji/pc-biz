<template>
<component :is="render"></component>
</template>
<script setup lang="jsx">
import { Button } from 'ant-design-vue'
import { Icon } from '..'
import { objectFuncs } from "@amix/tools"

const COMPONENT_NAME = 'RoEmebedButton'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { filterProps } = objectFuncs
const _this = getCurrentInstance().proxy
const props = defineProps({
  //设置按钮载入状态
  loading:{
    type:Boolean
  } ,
  //按钮失效状态
  disabled:{
    type:Boolean
  } ,
  //按钮点击事件
  onClick:{
    type:Function
  } ,
  //按钮类型
  type: {
    type:String
  },
  //按钮类名
  className: {
    type:String
  },
  //按钮样式
  style:{
    type:Object
  } ,
  //按钮图标
  icon:{
    type:String
  } 
})
const state = reactive({
  loading: props.loading,
  disabled: props.disabled
})
watch(() => props.loading, (newLoading, oldLoading) => {
  if (newLoading !== oldLoading) {
    state.loading = newLoading
  }
})
watch(() => props.disabled, (newDisabled, oldDisabled) => {
  if (newDisabled !== oldDisabled) {
    state.disabled = newDisabled
  }
})
const _onClick = (e) => {
  props.onClick && props.onClick(e, {
    setLoading: _setLoading,
    setDisabled: _setDisabled
  })
}
const _setLoading = (loading) => {
  state.loading = loading
}
const _setDisabled = (disabled) => {
  state.disabled = disabled
}
const render = () => {
  return (
      <Button
        {...filterProps(props, ['size', 'icon', 'selectbind', 'onClick', 'loading', 'disabled', 'prefix'])}
        style={{ height: '18px', lineHeight: '12px', borderRadius: '3px', fontSize: '12px', ...props.style }}
        class={`${_prefix}-button-${props.type} ${props.className}`}
        onClick={_onClick}
        size='small'
        loading={state.loading}
        disabled={state.disabled}
      >
        {props.icon && <Icon type={props.icon}/>}
        {_this.$slots.default && _this.$slots.default()}
      </Button>)
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
