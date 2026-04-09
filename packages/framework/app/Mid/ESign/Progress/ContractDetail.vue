<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, rest, Message, Fieldset } from '@amix/components/src/index'
import ContractDocumentList from './ContractDocumentList';
import ContractDocumentDanfangList from './ContractDocumentDanfangList';

let _this  = getCurrentInstance().proxy
const props = defineProps(['contractId','contractApplyId'])

const state = reactive({})


const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
};

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
};

// 获取承租人名称
const getCustName = () => {
  return _this.voInfo.getValue("custName");
}

const render = () => {
    return (<div>
      <Fieldset legend="合同基本信息" >
        <DetailInfo
            dataFormId="esign-ESignProgressContractBaseInfo"
            formReady={formReady}
            contextPath="mid"
            dataReady={dataReady}
            params = {{contractId: props.contractId, contractApplyId: props.contractApplyId}}/>
      </Fieldset>
      <Fieldset legend="合同文件资料" >
        <ContractDocumentList contractId = {props.contractId} contractApplyId = {props.contractApplyId} getCustName={getCustName}/>
      </Fieldset>
      <Fieldset legend="单方文件资料" >
        <ContractDocumentDanfangList contractId = {props.contractId} contractApplyId = {props.contractApplyId} getCustName={getCustName}/>
      </Fieldset>
  </div>)
}
</script>

<style lang="less">

</style>
