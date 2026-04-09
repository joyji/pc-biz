<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractTerminateRentList from './ContractTerminateRentList';
import ContractTerminateFundList from './ContractTerminateFundList';
import ContractTerminateCashDetailList from './ContractTerminateCashDetailList';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'newContractApplyId', 'readOnly', 'getSubRegionComponent', 'baseThis']);

const contractTerminateRentListRef = ref();

const contractTerminateFundListRef = ref();

const contractTerminateCashDetailListRef = ref();

const state = reactive({
  tabOptions: [{
    tab: '租金计划',
    key: 'ContractTerminateRentList',
    content: <ContractTerminateRentList getSubRegionComponent={props.getSubRegionComponent} newContractApplyId={props.newContractApplyId} ref={contractTerminateRentListRef} />
  }, {
    tab: '资金收付计划',
    key: 'ContractTerminateFundList',
    content: <ContractTerminateFundList getSubRegionComponent={props.getSubRegionComponent} baseThis={props.baseThis} readOnly={props.readOnly} newContractApplyId={props.newContractApplyId} ref={contractTerminateFundListRef} />
  }, {
    tab: '现金流',
    key: 'ContractTerminateCashDetailList',
    content: <ContractTerminateCashDetailList newContractApplyId={props.newContractApplyId} ref={contractTerminateCashDetailListRef} />
  }]
});

const render = () => {
  return (
    <div class="ContractTerminatePlanList">
      <Tabs options={state.tabOptions} forceRender={true} />
    </div>
  )
}

defineExpose({
  contractTerminateRentListRef,
  contractTerminateFundListRef,
  contractTerminateCashDetailListRef
})

</script>
