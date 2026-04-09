<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeGuaranteeMethodHisList from './His/ContractAssetChangeGuaranteeMethodHisList';
import ContractAssetChangeGuaranteeMethodList from './List/ContractAssetChangeGuaranteeMethodList';

const props = defineProps(['contractApplyId', 'newContractApplyId', 'readOnly']);

const guaranteeHisRef = ref();

const guaranteeRef = ref();

const render = () => {
  return (
    <div class="contractAssetChangeGuaranteeMethodListInfo">
      <ContractAssetChangeGuaranteeMethodHisList guaranteeRef={guaranteeRef} ref={guaranteeHisRef} contractApplyId={props.contractApplyId} />
      <ContractAssetChangeGuaranteeMethodList ref={guaranteeRef} guaranteeHisRef={guaranteeHisRef} readOnly={props.readOnly} newContractApplyId={props.newContractApplyId} />
    </div>
  )
}

</script>
