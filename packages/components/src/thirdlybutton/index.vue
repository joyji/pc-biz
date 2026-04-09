<template>
    <component :is="_renderThirdlyButton" />
</template>
<script setup lang="jsx">
import Button from '../button'

const COMPONENT_NAME = 'RoThirdlyButton'
defineOptions({
  name: COMPONENT_NAME
})

const attrs = useAttrs()
const _this = getCurrentInstance().proxy

const _renderThirdlyButton = () => {
  return (<Button {...attrs} type='thirdly'>{_this.$slots.default && _this.$slots.default()}</Button>)
}
</script>
