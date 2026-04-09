<template>
  <component :is='_renderLicenceUserHist'></component>
</template>

<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])
_this.licenceType  = props.param.licenceType 
const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
};


const _renderLicenceUserHist = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceUserHistList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={10}
         params={{licenceType:props.param.licenceType}}
         contextPath={'pre'}
      />
  )
}
</script>
<style lang='less'>
</style>

