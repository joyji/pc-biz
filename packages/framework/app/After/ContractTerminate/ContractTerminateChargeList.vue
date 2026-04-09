<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractTerminateFundChargeList from './ChargeList/ContractTerminateFundChargeList';
import ContractTerminateRentChargeList from './ChargeList/ContractTerminateRentChargeList';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param']);

const render = () => {
  return (
    <div class="ContractTerminatePlanList">
      <ContractTerminateFundChargeList contractApplyId={props.param.contractApplyId} newContractApplyId={props.param.newContractApplyId} />
      <ContractTerminateRentChargeList contractApplyId={props.param.contractApplyId} newContractApplyId={props.param.newContractApplyId}/>
    </div>
  )
}
</script>
