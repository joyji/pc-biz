<template>
    <component :is="_renderDeleteButton" />
</template>
<script setup lang="jsx">
import Button from '../button'

const COMPONENT_NAME = 'RoDeleteButton'
defineOptions({
  name: COMPONENT_NAME,
})

const attrs = useAttrs()
const _this = getCurrentInstance().proxy

const _renderDeleteButton = () => {
  return (<Button {...attrs} type='primary'>{_this.$slots.default ? _this.$slots.default() : '删除'}</Button>)
}
</script>
