<template>
    <component :is='_render'/>
</template>

<script setup lang="jsx">
import { useAttrs } from 'vue';
import { Upload } from '..';

const COMPONENT_NAME = 'RoGridIconUpload'
defineOptions({
  name: COMPONENT_NAME,
})
const attrs = useAttrs()
const _render = () => {
return (
    <Upload
        {...attrs}
        buttonType='b'
    />
)
}
</script>
