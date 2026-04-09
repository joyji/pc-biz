<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({})

const state = reactive({})


onMounted(() => {
})

const render = () => {
  return (<div>Imageflow</div>)
}
</script>

<style lang="less">
</style>
