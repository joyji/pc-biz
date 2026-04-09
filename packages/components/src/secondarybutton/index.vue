<template>
    <component :is="_renderSecondaryButton" />
</template>
<script setup lang="jsx">
import Button from '../button'

const COMPONENT_NAME = 'RoSecondaryButton'
defineOptions({
  name: COMPONENT_NAME
})

const attrs = useAttrs()
const _this = getCurrentInstance().proxy

const _renderSecondaryButton = () => {
  return (<Button {...attrs} type='secondary'>{_this.$slots.default && _this.$slots.default()}</Button>)
}
</script>
