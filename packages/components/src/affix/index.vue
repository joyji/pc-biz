<template>
  <component :is="_renderAffix" />
</template>
<script setup lang="jsx">
const COMPONENT_NAME = 'RoAffix'
defineOptions({
  name: COMPONENT_NAME,
})

const { proxy } = getCurrentInstance()
const _this = proxy
const affixInstance= ref()
onMounted(() => {
  const children = affixInstance.value.children[0]
  const affixInstance = affixInstance
  const rect = children.getBoundingClientRect()
  affixInstance.style.position = 'fixed'
  affixInstance.style.left = rect.left + 'px'
  affixInstance.style.top = rect.top + 'px'
})
const _renderAffix = () => {
  return (
      <div
        ref={affixInstance}
        // style={{ position: 'fixed' }}
      >
        {
          _this.$slots.default && _this.$slots.default()
        }
      </div>
  )
}
</script>
<style lang="">

</style>
