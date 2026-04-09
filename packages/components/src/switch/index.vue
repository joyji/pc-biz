<template>
    <component :is="renderSwitch"></component>
</template>
<script setup lang="jsx">
import { Switch } from 'ant-design-vue'
const { layoutSize } = inject('GLOBAL_CONFIG', {})
const attrs = useAttrs()

const COMPONENT_NAME = 'RoSwitch'
defineOptions({
  name: COMPONENT_NAME
})

const renderSwitch = () => {
    return (
        <Switch {...attrs} size={layoutSize === 'small' ? 'small' : 'default'}/>
    )
}
</script>
