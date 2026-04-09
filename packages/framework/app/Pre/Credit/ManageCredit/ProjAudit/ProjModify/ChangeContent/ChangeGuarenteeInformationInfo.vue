<template>
  <component :is='_renderGuarenteeInformationInfo'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading","projManageId",'compareL','compareR','compareId','showDiff','setChangeGuarenteeInformationInfoReady'])
console.log(props);
const state = reactive({
    readOnly:props.reading,
})

const tableRefresh = ()=>{
  _this.voList.refresh()
}

const dataReady = (voList) => {
  _this.voList = voList
  props.setChangeGuarenteeInformationInfoReady&&props.setChangeGuarenteeInformationInfoReady(true)
}

const formReady = (voList) =>{
    _this.voList = voList
}

const refresh = ()=>{
  _this.voList.refresh()
}

const _renderGuarenteeInformationInfo = () => {
  return (
      <DataTable
          dataFormId="credit-CopyGuarenteeInformation"
          params={{projManageId:props.projManageId}}
          dataReady={dataReady}
          formReady={formReady}
          reading={state.readOnly}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareId}
          majorKey={'guarantorId'}
          showDiff={props.showDiff}
          contextPath={'pre'}
          //enableTotal
          closeSelection={true}
      />
  )
}
defineExpose({
  refresh
})
</script>
<style lang='less'>

</style>
