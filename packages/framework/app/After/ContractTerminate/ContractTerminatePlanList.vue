<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractTerminateFundBeforeList from './PlanList/ContractTerminateFundBeforeList';
import ContractTerminateRentBeforeList from './PlanList/ContractTerminateRentBeforeList';
import ContractTerminateCashDetailBeforeList from './PlanList/ContractTerminateCashDetailBeforeList';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param']);

const rentBeforeListRef = ref();

const fundBeforeListRef = ref();

const attrs = useAttrs();

const render = () => {
  return (
    <div class="ContractTerminatePlanList">
      <ContractTerminateFundBeforeList
        contractApplyId={props.param.contractApplyId}
        newContractApplyId={props.param.newContractApplyId}
        ref={fundBeforeListRef}
        getSubRegionComponent={attrs.getSubRegionComponent}
      />
      <ContractTerminateRentBeforeList getSubRegionComponent={attrs.getSubRegionComponent} newContractApplyId={props.param.newContractApplyId} contractApplyId={props.param.contractApplyId} ref={rentBeforeListRef} />
      <ContractTerminateCashDetailBeforeList contractApplyId={props.param.contractApplyId} newContractApplyId={props.param.newContractApplyId} />
    </div>
  )
}

defineExpose({
  rentBeforeListRef,
  fundBeforeListRef
})

</script>
