<template>
  <component :is='_renderSupplierSpecialEvent'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps(["param", "reading"])
_this.supId  = props.param.supId
const state = reactive({
  readOnly:props.reading,
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
};


const _renderSupplierSpecialEvent = () => {
  return (
      <DataTable
         dataFormId="cust-SpecialEvent"
         params={{id: _this.supId}}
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

