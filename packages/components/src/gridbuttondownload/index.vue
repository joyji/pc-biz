<template>
    <component :is='_render'/>
</template>

<script setup lang="jsx">
import { useAttrs } from 'vue';
import { Download } from '..';

const COMPONENT_NAME = 'RoGridButtonDownload'
defineOptions({
  name: COMPONENT_NAME,
})

const attrs = useAttrs()
const _render = () => {
return (
    <Download
        {...attrs}
        buttonType='a'
    />
)
}
</script>
