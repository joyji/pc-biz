<template>
    <component :is='_renderLabel'/>
</template>

<script setup lang="jsx">
const { valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})
const _this = getCurrentInstance().proxy

const COMPONENT_NAME = 'RoLabel'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  //值为空时的占位符
  valuenullholder:{
    type:String
  } ,
  //如果值为true，表示该控件用在列表上
  isTable: {
    type:Boolean
  },
  //控件的值
  value:{
    type:String
  } 
})
const _renderLabel = () => {
  const valueHolder = props.valuenullholder ? props.valuenullholder : valueNullHolder
  return (
    !props.isTable && !props.value
      ? <div class={`${_prefix}-label-null ${_prefix}-under-line-${readingInfoUnderLine}`}>
          {valueHolder}
        </div>
      : <div class={`${_prefix}-label-value ${_prefix}-under-line-${!props.isTable && readingInfoUnderLine}`}>
          {props.value}
        </div>
  )
}
</script>

<style lang="less">
 @import url('./style/index.less');
</style>
