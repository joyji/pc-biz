<template>
   <component :is="_renderLink" />
</template>
<script setup lang="jsx">
const COMPONENT_NAME = 'RoAnchorLink'
defineOptions({
  name: COMPONENT_NAME,
})
const props = defineProps({
  title: String,
  id: String
})
const _renderLink = () => {
  return (<div id={props.id}>{props.title}</div>)
}
</script>
<style lang="less">

</style>
