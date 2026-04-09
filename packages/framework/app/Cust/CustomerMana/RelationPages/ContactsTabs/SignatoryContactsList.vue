<template>
  <component :is='_renderSignatoryContactsList'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
let insThis = {}

const props = defineProps({
  param : Object
})

const formReady = (voList) => {
  insThis.voList = voList
}

const dataReady = (voList) => {
  insThis.voList = voList

};

const _renderSignatoryContactsList = () => {
  return (
      <DataTable
         dataFormId="cust-SignatoryContactsList"
         formReady={formReady}
         contextPath={'cust'}
         dataReady={dataReady}
         params={{id:props.param.custId}}
         />
  )
}
</script>
<style lang='less'>
</style>

