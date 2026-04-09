<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractAssetChangeRelationChosenList from './ContractAssetChangeRelationChosenList';
import ContractAssetChangeRelationChooseList from './ContractAssetChangeRelationChooseList';

const props = defineProps(['businessId', 'contractApplyId', 'readOnly']);

const contractAssetChangeRelationChooseListRef = ref();

const contractAssetChangeRelationChosenListRef = ref();

const render = () => {
  return (
    <div class="contractAssetChangeRelation">
      <ContractAssetChangeRelationChooseList
        readOnly={props.readOnly}
        businessId={props.businessId}
        contractApplyId={props.contractApplyId}
        chosenRef={contractAssetChangeRelationChosenListRef}
        ref={contractAssetChangeRelationChooseListRef} 
      />
      <ContractAssetChangeRelationChosenList
        businessId={props.businessId}
        readOnly={props.readOnly}
        chooseRef={contractAssetChangeRelationChooseListRef}
        ref={contractAssetChangeRelationChosenListRef}
      />
    </div>
  )
}

</script>
