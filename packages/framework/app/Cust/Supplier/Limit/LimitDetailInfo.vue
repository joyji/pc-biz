<!--
 * @Author: xhan4
 * @Date: 2022-05-11 16:31:34
 * @LastEditTime: 2022-05-11 18:05:38
 * @LastEditors: xhan4
 * @Description: TaxRateInfo
-->
<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>
import UseCreditDetailList from './UseCreditDetailList.vue'
import PrepayCreditUsedAmtList from './PrepayCreditUsedAmtList.vue'
import NoInvoiceCreditUsedAmtList from './NoInvoiceCreditUsedAmtList.vue'
import {onUnmounted} from "vue";

const props = defineProps({
  readOnly: String,
  suppAccessId: String,
  suppId: String,
  shared: String
})

let insThis = {}
insThis.roReadOnly = props.readOnly

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
})

const formReady = (voinfo) => {
  insThis.voinfo = voinfo
}

const saveInfo = () => {
  return insThis.voinfo.saveData()
}

const saveWithoutValidate = () => {
  return insThis.voinfo.saveWithoutValidate()
}

const render = () => {
  return (
      <div class="pnlHisCoopProj">
        <UseCreditDetailList suppAccessId = {props.suppAccessId} suppId = {props.suppId} shared={props.shared} readOnly={true}/>
        <PrepayCreditUsedAmtList suppAccessId = {props.suppAccessId} suppId = {props.suppId} shared={props.shared} readOnly={true}/>
        <NoInvoiceCreditUsedAmtList suppAccessId = {props.suppAccessId} suppId = {props.suppId} shared={props.shared} readOnly={true}/>
      </div>
  )
}

defineExpose({
  saveInfo,
  saveWithoutValidate
})
</script>
<style lang="less">
.pnlHisCoopProj{
  .ant-table-body{
    min-height: initial !important;
  }
}
</style>