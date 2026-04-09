<template>
    <component :is="_renderAddButton" />
</template>
<script setup lang="jsx">
import Button from '../button'

const COMPONENT_NAME = 'RoAddButton'
defineOptions({
  name: COMPONENT_NAME,
})

const _this = getCurrentInstance().proxy
const attrs = useAttrs()

const _renderAddButton = () => {
  return (<Button {...attrs} type='primary'>{_this.$slots.default ? _this.$slots.default() : '新增'}</Button>)
}
</script>
