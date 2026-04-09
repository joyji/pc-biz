<template>
  <component :is="_renderLayout" />
</template>
<script lang="jsx" setup>
import { Fieldset } from "@amix/components";
import BaseInfo from "./Credit/BaseInfo.vue";
// import CustCreditLimtInfo from './CustCreditLimtInfo.vue'
import SupplierInfo from './Credit/SupplierDetail.vue'
import SupplierSpecialEvent from "./Credit/SupplierSpecialEvent.vue";
import LeaseList from './Credit/LeaseList.vue'
import RiskExposureInfo from './Credit/RiskExposureInfo.vue'
// import CommercialConditionInfo from './CommericalConditionInfoPages/CommercialConditionInfo.vue'
import OtherInfo from "../../../Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/OtherInfo.vue";
import GuarenteeInformationInfo from "./Credit/GuarenteeInformationInfo.vue";
import Collateral from "./Credit/Collateral.vue";
import CommercialConditionInfo from "./Credit/CommericalConditionInfoPages/CommercialConditionInfo.vue";
import CreditReviewInfo from "../../../Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/CreditReviewInfo.vue";
import CreditReviewConclusionInfo from "../../../Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/CreditReviewConclusionInfo.vue";
import numeral from "numeral";
import {onUnmounted} from "vue";

const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
  getSubRegionComponent:Function,
});
const { proxy } = getCurrentInstance();
const _this = proxy;
let insThis = {}
const state = reactive({
  show: true,
  infoReady: false,
  readOnly: props.readOnly,
  showSupply: false,
  projAmtList: {},
  extParams: {
    contractApplyId: props?.param?.contractApplyId,
    projManageId: props?.param?.projManageId,
  },
  bizDirectionBig: null,
  specialEvent: false,
  supplierId: null,
  supplierCustId: null
});
const bizTypeRef = ref('')
const showSupplyRef =ref(false)


const pushBizDirectionBig = (value) => {
  state.bizDirectionBig = value
  insThis.leaseList?.pushBizDirectionBig(value)
}

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
  bizTypeRef.value = ''
  showSupplyRef.value = null
})

const refreshProjAmt = (k, v) => {
  let total = numeral(0);
  for (let key of Object.keys(state.projAmtList)) {
    total.add(state.projAmtList[key] || 0);
  }
  insThis.baseInfoContent.setProjAmt(total.value());
};


const baseInfoDataReady = (baseInfo) => {
  bizTypeRef.value = baseInfo.getValue("bizType");
  state.specialEvent= baseInfo.getValue("specialEvent");
  state.supplierId=baseInfo.getValue("supplierId");
  state.supplierCustId=baseInfo.getValue("supplierCustId");
  state.bizDirectionBig=baseInfo.getValue("bizDirectionBig");
  refreshComm(baseInfo.getValue("bizType"));
};
const leaseListReady = () => {
  pushBizDirectionBig(state.bizDirectionBig)
}
const bizTypeOnChange = (bizType) => {
  bizTypeRef.value = bizType
  refreshComm(bizType);
};

const refreshComm = (bizType) => {
  showSupplyRef.value = ["DIRECT_LEASE_MOV_DOM", "DIRECT_LEASE_MOV_EXT", "DIRECT_LEASE_IMMOV", "FORMAL_BACK_LEASE_INVOICE", "FORMAL_BACK_LEASE_NON_INVOICE"].includes(bizType);
};

const wrapPromise = (cb, sourceName) => {
  return new Promise((resolve, reject) => {
    try {
      cb().then(res => resolve(res)).catch(e => {
        if (typeof e === 'object') {
          e.sourceName = sourceName
        }
        reject(e)
      })
    } catch (e) {
      if (typeof e === 'object') {
        e.sourceName = sourceName
      }
      reject(e)
    }
  })
}

const executeSequentially = async (promiseFunctions) => {
  const errors = [];

  for (const fn of promiseFunctions) {
    try {
      await fn();
    } catch (e) {
      errors.push(e);
    }
  }

  if (errors.length > 0) {
    throw errors.length === 1 ? errors[0] : new AggregateError(errors, "Multiple errors occurred");
  }
};

const saveAll = () => {
  return new Promise(async (resolve, reject) => {
    if (props.readOnly) {
      resolve();
      return;
    }

    try {
      await executeSequentially([
        () => wrapPromise(insThis.baseInfoContent.saveBaseInfo, '基本信息'),
        () => wrapPromise(insThis.commerCialInfo.getSave, '商务条件')
      ]);
      resolve();
    } catch (e) {
      if (typeof e === 'object') e.tabName = '授信信息';
      reject(e);
    }
  });
};

const validateAll = () => {
  return new Promise((resovle, reject) => {
    if (props.readOnly) {
      resovle()
      return
    }
    let allPromise = [
      wrapPromise(insThis.baseInfoContent.validateBaseInfo,'基本信息')
    ];
    if (showSupplyRef.value) {
      let commercial = wrapPromise(insThis.commerCialInfo.getValidate,'商务条件');
      allPromise.push(commercial);
    } else {
      let commercial = wrapPromise(insThis.commerCialInfo.getValidate,'商务条件');
      allPromise.push(commercial);
    }
    Promise.all(allPromise)
      .then((res) => {
        resovle(res);
      })
      .catch((e) => {
        if (typeof e === 'object') {
          e.tabName = '授信信息'
        }
        reject(e);
      });
  });
};

const updatePaymentExtra = () =>{
  insThis.commerCialInfo.updatePaymentExtra();
}

const _renderLayout = () => {
  return (
    <div>
      <Fieldset legend={'项目基本信息'} expanded={true} >
        <BaseInfo
          ref={instance => insThis.baseInfoContent = instance}
          param={{ ...state.extParams, readonly: state.readOnly, pushBizDirectionBig: pushBizDirectionBig }}
          bizTypeOnChange={bizTypeOnChange}
          baseInfoDataReady={baseInfoDataReady}
          reading={state.readOnly}
        />
      </Fieldset>

      <Fieldset legend={'风险敞口信息'} expanded={true} >
        <RiskExposureInfo
          ref={instance => insThis.riskInfo = instance}
          reading={state.readOnly}
          // leaseListReady={leaseListReady}
          param={{
            ...state.extParams,
          }}
        />
      </Fieldset>

      <div>
        {
          bizTypeRef.value && showSupplyRef.value ?
            <div>
                <Fieldset legend={'供应商信息'} expanded={true}>
                  <SupplierInfo
                    ref={instance => insThis.supInfo = instance}
                    reading={state.readOnly}
                    param={{
                      ...state.extParams,
                      bizType: bizTypeRef.value
                    }} />
                </Fieldset>
                {state.specialEvent ?
                    <Fieldset legend={'供应商特殊事项'} expanded={true}>
                      <SupplierSpecialEvent
                          reading={state.readOnly}
                          param = {{ supId :state.supplierCustId }}
                      />
                    </Fieldset> :
                    <div></div>
                }
            </div> :
            <div></div>
        }
      </div>

      <div>
        {
          bizTypeRef.value?
            <div>
              <Fieldset legend={'租赁物信息'} expanded={true}>
                <LeaseList
                  ref={instance => insThis.leaseList = instance}
                  reading={state.readOnly}
                  baseInfoRef={insThis.baseInfoContent}
                  //leaseListReady={leaseListReady}
                  param={{
                    ...props.param,
                    ...state.extParams,
                    bizDirectionBig: state.bizDirectionBig
                  }}
                  getSubRegionComponent={props.getSubRegionComponent}
                  updatePaymentExtra = {updatePaymentExtra}
                />
              </Fieldset>
              <Fieldset legend={'商务条件'} expanded={true}>
                <CommercialConditionInfo
                  ref={instance => insThis.commerCialInfo = instance}
                  reading={state.readOnly}
                  param={{
                    ...props.param,
                    ...state.extParams,
                    bizType: bizTypeRef.value,
                    bizDirectionBig: state.bizDirectionBig,
                    relationType: "proj",
                    relationId: props.param.projManageId
                  }}
                  getSubRegionComponent={props.getSubRegionComponent}
                />
              </Fieldset>
            </div> : ''
        }
      </div>

      <Fieldset legend={'担保信息'} expanded={true}>
        <GuarenteeInformationInfo
          ref={instance => insThis.guarenteeList = instance}
          param={{...state.extParams, readonly: state.readOnly, ...props.param.workflowTask}}
          getSubRegionComponent={props.getSubRegionComponent}

          reading={state.readOnly} />
      </Fieldset>

      <Fieldset legend={'抵质押物信息'} expanded={true}>
        <Collateral
          ref={instance => insThis.collateral = instance}
          param={{ ...state.extParams, readonly: state.readOnly }}
          reading={state.readOnly} />
      </Fieldset>

      <Fieldset legend={'信审信息'} expanded={true}>
        <CreditReviewInfo
          param = {{ projManageId : props.param.projManageId,readonly: true}}
          reading={true} />
      </Fieldset>

      <Fieldset legend={'评审结论表'} expanded={true}>
        <CreditReviewConclusionInfo
            param = {{ projManageId : props.param.projManageId,readonly: true}}
            reading={true} />
      </Fieldset>

      <Fieldset legend={'其他信息'} expanded={true}>
        <OtherInfo
          ref={instance => insThis.otherInfo = instance}
          param = {{ projManageId : props.param.projManageId,readonly: true}}
          reading={true} />
      </Fieldset>
    </div>
  );
};
defineExpose({
  saveAll,
  validateAll,
});
</script>
<style lang="less"></style>
