<template>
  <component :is='_renderSignatoryContactsList'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps({
  param : Object
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
  _this.voList = voList

};

const _renderSignatoryContactsList = () => {
  return (
      <DataTable
         dataFormId="cust-SignatoryContactsList"
         formReady={formReady}
         contextPath={'cust'}
         dataReady={dataReady}
         params={{id:props.param.custId,isMainContact: props.param.isMainContact}}
         />
  )
}
</script>
<style lang='less'>
</style>

