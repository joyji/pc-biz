
<template>
    <Panel :="attrs" :blockId="props.blockId">
        <slot></slot>
    </Panel>
</template>
<script setup lang="jsx">
import { Collapse } from 'ant-design-vue'
import { useAttrs, provide } from 'vue'

const COMPONENT_NAME = 'RoCollapsePanel'
defineOptions({
  name: COMPONENT_NAME,
})

const { Panel } = Collapse
const attrs = useAttrs()
const props = defineProps({
    blockId: String
})
provide('blockId', props.blockId)
</script>
<style lang="">

</style>
