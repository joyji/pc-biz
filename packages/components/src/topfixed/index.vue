<template>
  <component :is="renderTopFixed"></component>
</template>
<script setup lang="jsx">
import {eventBus} from "@amix/tools";

const COMPONENT_NAME = 'RoTopFixed'
defineOptions({
  name: COMPONENT_NAME
})
const {_prefix} = inject('GLOBAL_CONFIG', {})

const props = defineProps({
  //标题
  title: {
    type: Object
  },
  //自定义样式
  style: {
    type: Object,
    default: () => {
    }
  },
  //标题样式
  titleStyle: {
    type: Object,
    default: () => {
    }
  },
  //主体内容样式
  bodyStyle: {
    type: Object,
    default: () => {
    }
  },
  id: {
    type: String
  },
  height: {
    type: Number,
    default: 54
  },
  button:{
    type:Object
  }
})
const _this = getCurrentInstance().proxy;

onMounted(() => {
  eventBus.emit('changeTopFixed',true)
})

const renderTopFixed = () => {
  const children = _this.$slots.default ? _this.$slots.default() : null
  return (
      <div style={{height: '100%', ...props.style}}>
        <div style={{height:'12px',background:'rgb(244, 245, 249)'}}></div>
        <div
            style={{height: `${props.height}px`, display:'flex',justifyContent: 'space-between',alignItems:'center', ...props.titleStyle}}
            class={`${_prefix}-topFixed`}
            id={props.id}
        >
          <div class={`${_prefix}-topFixed-title`}>{props.title}</div>
          <div style={{display:'flex'}}>{props.button}</div>
        </div>
        <div
            class={`${_prefix}-topFixed-content`}
            style={{
              height: `calc(100% - ${props.height + 12}px)`,             
              ...props.bodyStyle
            }}
        >
          {children}
        </div>
      </div>
  );
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
