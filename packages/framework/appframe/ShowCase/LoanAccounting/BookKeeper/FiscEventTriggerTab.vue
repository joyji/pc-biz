<!--
 * @Author: xhan4
 * @Date: 2022-04-11 15:13:31
 * @LastEditTime: 2022-04-11 15:30:31
 * @LastEditors: xhan4
 * @Description: FiscEventTriggerTab
-->
<template>
  <component :is="_renderFiscEventTriggerTab"/>
</template>
<script lang="jsx" setup>
import {Tabs} from "@amix/components"
import LoanIssuanceTriggerInfo from './LoanIssuanceTriggerInfo'
import LoanRepaymentInfo from './LoanRepaymentInfo'
import PrepaymentInfo from './PrepaymentInfo'


let _this  = getCurrentInstance().proxy
const state = reactive({
  planName: null
})
_this.tabsOptions = [
  {
    tab: langData.base.appframe.showCase.lending,
    key: 'LoanIssuanceTriggerInfo',
    content: <LoanIssuanceTriggerInfo/>
  },
  {

    tab: langData.base.appframe.showCase.generalReimbursement,
    key: 'LoanRepaymentInfo',
    content: <LoanRepaymentInfo/>
  },
  {

    tab: langData.base.appframe.showCase.prepayment,
    key: 'PrepaymentInfo',
    content: <PrepaymentInfo/>
  }
]

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const _renderFiscEventTriggerTab = () => {
  return (
      <div>
        <Tabs tabPosition={'left'} type='line' style={{color: '#9fa1a3'}} options={_this.tabsOptions}/>
      </div>
  )
}

</script>
<style lang="">

</style>
