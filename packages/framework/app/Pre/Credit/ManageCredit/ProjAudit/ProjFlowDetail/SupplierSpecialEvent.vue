<template>
  <component :is='_renderSupplierSpecialEvent'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

let insThis = {}

const props = defineProps(["param", "reading"])
insThis.supId  = props.param.supId
const state = reactive({
  readOnly:props.reading,
})
onUnmounted(()=>{

})
const formReady = (voList) => {
  insThis.voList = voList
}

const dataReady = (voList) => {
};


const _renderSupplierSpecialEvent = () => {
  return (
      <DataTable
         dataFormId="cust-SpecialEvent"
         params={{id: insThis.supId}}
         contextPath="cust"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={10}
      />
  )
}
</script>
<style lang='less'>
</style>

