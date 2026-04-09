<template>
  <component :is='_renderSupplierSpecialEvent'></component>
</template>

<script lang="jsx" setup>
import {onUnmounted} from "vue";

let insThis = {}
const props = defineProps(["param", "reading"])
insThis.supId  = props.param.supId

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})



const formReady = (voList) => {
  // insThis.voList = voList
}

const dataReady = (voList) => {
};


const _renderSupplierSpecialEvent = () => {
  return (
      <DataTable
         dataFormId="credit-SupEventList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={10}
         params={{supId:insThis.supId }}
         contextPath="pre"
      />
  )
}
</script>
<style lang='less'>
</style>

