<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,} from '@amix/components';
import {onUnmounted, reactive} from "vue";

const props = defineProps({
  contractApplyId: String,
  readOnly: Boolean,
  compareL: Object,
  compareR: Object,
  compareId: Object,
  showDiff: Object,
  ready:Function

});
const state = reactive({
  equipCount: 0,
  ifAllIndGua: false
});

const _this = getCurrentInstance().proxy;
let insThis = {}

const formReady = (voinfo) => {
  insThis.voinfo = voinfo
  props.ready&&props.ready()
}

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
});

onMounted(() => {
  //refreshFollowInvoiceConfirmInfo();
})

const refreshFollowInvoiceConfirmInfo = async() => {
  await  _this.$rest.get(`/contractEquip/getEquipCountByContractApplyId/${props.contractApplyId}`, {contextPath: 'mid'}, undefined, "mid").then(res => {
    state.equipCount = res;
  })
  await _this.$rest.get(`/contractIssue/ifAllIndGuaWithoutManufacturer/${props.contractApplyId}`, {contextPath: 'mid'}, undefined, "mid").then(res => {
    state.ifAllIndGua = res.data;
  })

  // state.equipCount = _this.$rest.get(`/contractEquip/getEquipCountByContractApplyId/${props.contractApplyId}`, {contextPath: 'mid'}, undefined, "mid");
  // const guaRes = _this.$rest.get(`/contractIssue/ifAllIndGuaWithoutManufacturer/${props.contractApplyId}`, {contextPath: 'mid'}, undefined, "mid");
  // state.ifAllIndGua = guaRes.data;
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo;
  let bizType = insThis.voinfo.getValue('bizType');
  //根据直租回租控制购买合同编号是否必输
  //纯回
  if('BACK_LEASE_MOV' === bizType || 'BACK_LEASE_IMMOV' === bizType || 'FORMAL_BACK_LEASE_INVOICE' === bizType || 'FORMAL_BACK_LEASE_NON_INVOICE' === bizType) {
    insThis.voinfo.setValue('purchaseContractNo',null);
    insThis.voinfo.setItemRequired('purchaseContractNo',false);
  }

  //直租
  if('DIRECT_LEASE_MOV_DOM' === bizType || 'DIRECT_LEASE_MOV_EXT' === bizType || 'DIRECT_LEASE_IMMOV' === bizType   ){
    insThis.voinfo.setItemRequired('purchaseContractNo',true);
  }

  const ctrType = insThis.voinfo.getValue('contractType');
  watchContractType(ctrType);
  insThis.voinfo.setItemOnChange('contractType',(contractType) => watchContractType(contractType));
}

const watchContractType = async (contractType) => {
  // 直租 形回
  await refreshFollowInvoiceConfirmInfo()
  console.log('state.equipCount',state.equipCount)
  console.log('state.ifAllIndGua',state.ifAllIndGua)
  const directFormalBackArr = ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'];
  if (contractType) {
    if (contractType === 'NonStandard') {
      insThis.voinfo.setValue('ifBusinessApprove', 'Y');
      insThis.voinfo.setValueReadonly('ifBusinessApprove', true);
    }else if (contractType === 'Standard') {
      const bizDirectionBig = insThis.voinfo.getValue('bizDirectionBig');
      const bizType = insThis.voinfo.getValue('bizType');
      if (bizDirectionBig === '01' && directFormalBackArr.includes(bizType) && state.equipCount <= 5 && state.ifAllIndGua) {
        insThis.voinfo.setValueReadonly('ifBusinessApprove', false);
      }else {
        insThis.voinfo.setValue('ifBusinessApprove', 'Y');
        insThis.voinfo.setValueReadonly('ifBusinessApprove', true);

      }
    }
  }
}

const saveContractBaseInfo = (cb) => {
  return insThis.voinfo.saveData();
}
const validateContractBaseInfo = (cb) => {
  return insThis.voinfo.validate();
}
const setValue = (code,value)=>{
  insThis.voinfo.setValue(code,value)
}
const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractissue-ContractBaseInfo"
        dataReady={dataReady}
        formReady={formReady}
        reading={props.readOnly}
        contextPath="mid"
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
        compareL={props.compareL}
        compareR={props.compareR}
        compareId={props.compareId}
        showDiff={props.showDiff}
        columnNumber={props.compareId?1:0}
    />
  </div>;
}
defineExpose(({
  saveContractBaseInfo,
  validateContractBaseInfo,
  setValue,
}))
</script>
<style lang='less'>

</style>
