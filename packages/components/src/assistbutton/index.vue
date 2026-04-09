<template>
  <component :is="_renderAssistButton" />
</template>
<script setup lang="jsx">
import { Button } from 'ant-design-vue'
import { Icon } from '../index'
import { objectFuncs } from "@amix/tools"
import classnames from 'classnames'

const COMPONENT_NAME = 'RoAssistButton'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})

const { filterProps } = objectFuncs
const { proxy } = getCurrentInstance()
const _this = proxy
const props = defineProps({
  //按钮图标
  icon: {
    type:String
  },
  //按钮类型
  type: {
    type:String
  },
  //加载状态
  loading: {
    type:Boolean
  },
  //按钮点击事件
  onClick: {
    type:Function
  }
})
const state = reactive({
  loading: props.loading,
  disabled: props.disabled
})
watch(
  () => [props.loading, props.disabled],
  ([newLoading, newDisabled], [oldLoading, oldDisabled]) => {
    if (newLoading !== oldLoading) {
      state.loading = newLoading
    }
    if (newDisabled !== oldDisabled) {
      state.disabled = newDisabled
    }
  }
)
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

const _renderAssistButton = () => {
  const classes = classnames({
    [`${_prefix}-button-${props.type}`]: props.type,
    [`${_prefix}-button-assist`]: true
  })
  return (
          <Button
            {...filterProps(props, ['icon', 'selectbind', 'onClick', 'loading', 'disabled', 'prefix'])}
            class={classes}
            onClick={_onClick}
            loading={state.loading}
            disabled={state.disabled}
          >
            {props.icon && !state.loading && <Icon type={props.icon}/>}
            {_this.$slots.default && _this.$slots.default()}
          </Button>
  )
}
</script>
<style lang="less">
   @import url('./style/index.less');
</style>
