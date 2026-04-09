<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import Baselnfo from './Baselnfo';
import RiskExposure from './RiskExposure';
import SupplierInfoDetail from './SupplierInfoDetail';
import SupplierSpecialInfoDetail from './SupplierSpecialInfoDetail';
import LeaseList from './LeaseList';
import BusinessConditions from './BusinessConditions';
import Guarenteelnfo from './Guarenteelnfo';
import Collaterallnfo from './Collaterallnfo';
import CreditReviewInfo from './CreditReviewInfo';
import CreditOtherInfo from './CreditOtherInfo.vue';
import CreditReviewConclusionInfo from './CreditReviewConclusionInfo';

const props = defineProps(['contractApplyId', 'contractStage','supplierId','projManageId','projNo','contractId']);

const state = reactive({
  showSupplier: false,
  showSupplierSpecial: false,
});

const _this  = getCurrentInstance().proxy;

const baselnfoRef = ref();

const businessConditionsRef = ref();

const leaseListRef = ref();

const creditOtherInfoRef = ref();

const setShowSupplier = (t) => {
  state.showSupplier = t;
}

const setShowSupplierSpecial = (t) => {
  state.showSupplierSpecial = t;
}

const _render = () => {
  return (
    <div>
      <Baselnfo ref={baselnfoRef}
        contractId={props.contractId}
        businessConditionsRef={businessConditionsRef}
        leaseListRef={leaseListRef}
        setShowSupplierSpecial={setShowSupplierSpecial}
        setShowSupplier={setShowSupplier}
        contractApplyId={props.contractApplyId}
        contractStage={props.contractStage} />
      <RiskExposure contractId={props.contractId} contractStage={props.contractStage} />
      { state.showSupplier && <SupplierInfoDetail contractApplyId={props.contractApplyId} contractStage={props.contractStage} /> }
      { state.showSupplierSpecial && <SupplierSpecialInfoDetail supplierId={props.supplierId} /> }
      <LeaseList ref={leaseListRef} creditOtherInfoRef={creditOtherInfoRef} baselnfoRef={baselnfoRef} contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <BusinessConditions ref={businessConditionsRef}
        baselnfoRef={baselnfoRef}
        contractApplyId={props.contractApplyId}
        contractId={props.contractId}
        contractStage={props.contractStage} />
      <Guarenteelnfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <Collaterallnfo contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
      <CreditReviewInfo projNo={props.projNo} />
      <CreditReviewConclusionInfo projNo={props.projNo} />
      <CreditOtherInfo ref={creditOtherInfoRef} leaseListRef={leaseListRef} contractApplyId={props.contractApplyId} contractStage={props.contractStage} />
    </div>
  )
}

defineExpose({
  baselnfoRef,
  leaseListRef
})
</script>
