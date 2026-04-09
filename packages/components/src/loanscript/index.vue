<template>
    <component :is='_renderLoanScript'/>
</template>

<script setup lang="jsx">
import { rest } from '..'

const COMPONENT_NAME = 'RoLoanScript'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  src: {
    type: Array,
    default: () => []
  }
})
onMounted(() => {
  let tempArray = [].concat(props.src)
  tempArray = tempArray.map((s) => {
    if (!s.startsWith('http')) {
      return rest.getLocationURL(s)
    }
    return s
  })
  Promise.all(tempArray.map(s => rest.get(s))).then((result) => {
    result.forEach((res) => {
      eval(res)
    })
  }).catch((err) => {
    console.log(err)
  })
})
const _renderLoanScript = () => {
  return ''
}
</script>

<style lang="less">

</style>
