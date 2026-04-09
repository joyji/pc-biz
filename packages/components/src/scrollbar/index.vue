<template>
    <component :is="renderScrollBar">
    </component>
</template>
<script setup lang="jsx">
import scrollbarDecorate from './scrollbarDecorate';

const COMPONENT_NAME = 'RoScrollbar'
defineOptions({
  name: COMPONENT_NAME
})
const _this = getCurrentInstance().proxy;
const attrs = useAttrs()

const renderScrollBar = () => {
    return scrollbarDecorate(_this.$slots.default(), attrs)
}
</script>
