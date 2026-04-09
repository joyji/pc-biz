<template>
    <IconFont
        :type='props.type'
        :class='[props.class, props.disable ? "disabled" : ""]'
        :style='props.style'
        @click.prevent="click"
    />
</template>

<script setup lang="jsx">
import { createFromIconfontCN } from '@ant-design/icons-vue'
import * as Font from './iconfont.js'
const COMPONENT_NAME = 'RoIcon'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
    //图标类型
    type: {
        type: String
    },
    //是否禁用
    disable: {
        type: Boolean,
        default: false
    },
    //自定义样式名
    class:{
        type:String
    },
    //自定义样式
    style:{
        type: Object
    }
})
const emit = defineEmits(['click'])
const click = (e) => {
    if (!props.disable) {
      emit('click', e)
    }
}
const IconFont = createFromIconfontCN({
    scriptUrl: Font,
})
</script>

<style lang="less" scoped>
.disabled {
  color: #b2bac8;
  cursor: not-allowed;
}
</style>
