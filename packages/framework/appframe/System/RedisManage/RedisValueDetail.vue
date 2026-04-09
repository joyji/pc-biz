<template>
  <component :is='render'></component>
</template>
<script setup lang='jsx'>

const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const props = defineProps({
  param: Object
})

const state = reactive({
  valueText: ''
})

onMounted(() => {
  const { key } = props.param
  _this.$rest.get(`/cacheManage/getCacheValue/${key}`)
    .then((res) => {
      state.valueText = res
    })
})

const render = () => {
  return (
    <div>
      <Divider dashed>缓存值</Divider>
      <div class={`${_prefix}-develop-console-right-border`}>
        <pre class={`${_prefix}-develop-console-right-bash`}>
          {state.valueText}
        </pre>
      </div>
    </div>
  )
}
</script>

<style lang='less'>
</style>
