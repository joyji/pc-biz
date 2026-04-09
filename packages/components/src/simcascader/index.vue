<template>
    <component :is="renderCascader"></component>
</template>
<script setup lang='jsx'>
import { Cascader } from 'ant-design-vue'

const COMPONENT_NAME = 'RoSimCascader'
defineOptions({
  name: COMPONENT_NAME
})

const { layoutSize, _prefix } = inject('GLOBAL_CONFIG', {})

const props = defineProps({
    placeholder: String,
    className: String
})

const attrs = useAttrs()

const renderCascader = () => {
    return (
        <Cascader {...attrs} class={`${_prefix}-select-${layoutSize} ${props.className}`} placeholder={placeholder || '请选择'}/>
    )
}
</script>
