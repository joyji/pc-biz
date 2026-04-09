<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeCollateralHisList from './His/ContractAssetChangeCollateralHisList';
import ContractAssetChangeCollateralList from './List/ContractAssetChangeCollateralList';

const props = defineProps(['contractApplyId', 'newContractApplyId', 'readOnly', 'param']);

const collateralHisRef = ref();

const collateralRef = ref();

const render = () => {
  return (
    <div class="contractAssetChangeCollateralListInfo">
      <ContractAssetChangeCollateralHisList ref={collateralHisRef} collateralRef={collateralRef} contractApplyId={props.contractApplyId} />
      <ContractAssetChangeCollateralList ref={collateralRef} collateralHisRef={collateralHisRef} readOnly={props.readOnly} newContractApplyId={props.newContractApplyId} param={props.param} />
    </div>
  )
}

</script>
