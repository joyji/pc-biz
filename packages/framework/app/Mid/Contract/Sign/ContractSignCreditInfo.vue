<template>
  <component :is="_renderLayout"/>
</template>
<script lang="jsx" setup>
import {Fieldset} from "@amix/components";
import BaseInfo from "../Issue/Credit/BaseInfo.vue";
// import CustCreditLimtInfo from './CustCreditLimtInfo.vue'
// import SupplierInfo from './SupplierInfo.vue'
import LeaseList from '../Issue/Credit/LeaseList.vue'
import RiskExposureInfo from '../Issue/Credit/RiskExposureInfo.vue'
// import CommercialConditionInfo from './CommericalConditionInfoPages/CommercialConditionInfo.vue'
import OtherInfo from "../Issue/Credit/OtherInfo.vue";
import GuarenteeInformationInfo from "../Issue/Credit/GuarenteeInformationInfo.vue";
import Collateral from "../Issue/Credit/Collateral.vue";
import CommercialConditionInfo from "../Issue/Credit/CommericalConditionInfoPages/CommercialConditionInfo.vue";
import numeral from "numeral";

const props = defineProps({
  header: String,
  commonvalue: String,
  processor: String,
  param: Object,
  readOnly: Boolean,
  histTaskResourceMode: Boolean,
});
const {proxy} = getCurrentInstance();
const _this = proxy;
const state = reactive({
  show: true,
  infoReady: false,
  // readOnly:props.readOnly
  readOnly: true,
  showSupply: false,
  projAmtList: {},
  extParams: {
    contractApplyId: props?.param?.contractApplyId,
    projManageId: props?.param?.projManageId,
  },
  bizDirectionBig: null,
});

const pushProjAmt = (k, v) => {
  state.projAmtList[k] = v;
  if (state.readOnly) {
    return;
  }
  refreshProjAmt();
};

const pushBizDirectionBig = (value) => {
  state.bizDirectionBig = value
  _this.leaseList?.pushBizDirectionBig(value)
}


const refreshProjAmt = (k, v) => {
  let total = numeral(0);
  for (let key of Object.keys(state.projAmtList)) {
    total.add(state.projAmtList[key]);
  }
  _this.baseInfoContent.setProjAmt(total.value());
};

const baseInfoFormReady = (voInfo) => {
  state.infoReady = true;
};
const baseInfoDataReady = (baseInfo) => {
  state.bizType = baseInfo.getValue("bizType");
  refreshComm();
};
const leaseListReady = () => {
  pushBizDirectionBig(state.bizDirectionBig)
}
const bizTypeOnChange = (bizType) => {
  state.bizType = bizType;
  refreshComm();
};

const refreshComm = (bizType) => {
  state.showSupply =
      state.infoReady && state.bizType && ["1", "2", "3", "6", "7"].includes(state.bizType);
};

const saveAll = () => {
  let allPromise = [
    _this.baseInfoContent.tempSaveBaseInfo(),
    _this.otherInfo.tempSaveOtherInfo(),
  ];

  if (state.showSupply) {
  } else {
    let commercial = _this.commerCialInfo.getSave();
    allPromise.push(commercial);
  }

  new Promise((resovle, reject) => {
    Promise.all(allPromise)
        .then((r) => {
          resovle();
        })
        .catch((e) => {
          reject(e);
        });
  });
};

const _renderLayout = () => {
  return (
      <div>
        <Fieldset legend={'基本信息'} >
          <BaseInfo
              ref={instance => _this.baseInfoContent = instance}
              param={{...state.extParams, readonly: state.readOnly, pushBizDirectionBig: pushBizDirectionBig}}
              bizTypeOnChange={bizTypeOnChange}
              baseInfoFormReady={baseInfoFormReady}
              baseInfoDataReady={baseInfoDataReady}
              reading={state.readOnly}
          />
        </Fieldset>

        <Fieldset legend={'风险敞口信息'} >
          <RiskExposureInfo
              ref={instance => _this.riskInfo = instance}
              reading={state.readOnly}
              leaseListReady={leaseListReady}
              param={{
                ...state.extParams,
              }}
          />
        </Fieldset>

        {(state.infoReady && state.bizType) ? state.showSupply ? <>
              <Fieldset legend={'供应商信息'} >
                <SupplierInfo
                    ref={instance => _this.supInfo = instance}
                    reading={state.readOnly}
                    param={{
                      ...state.extParams,
                      bizType: state.bizType,
                      pushProjRisk: pushProjRisk,
                      pushProjAmt: pushProjAmt,
                      leaseListReady: leaseListReady,
                    }}/>
              </Fieldset>
            </>
            : <>
              <Fieldset legend={'租赁物信息'} >
                <LeaseList
                    ref={instance => _this.leaseList = instance}
                    reading={state.readOnly}
                    leaseListReady={leaseListReady}
                    param={{
                      ...state.extParams,
                      bizType: state.bizType,
                      relationType: "proj",
                      relationId: props.param.projManageId,
                      pushProjAmt: pushProjAmt,
                    }}
                />
              </Fieldset>
              <Fieldset legend={'商务条件'} >
                <CommercialConditionInfo
                    ref={instance => _this.commerCialInfo = instance}
                    reading={state.readOnly}
                    param={{
                      ...state.extParams,
                      bizType: state.bizType,
                      relationType: "proj",
                      relationId: props.param.projManageId,
                      pushProjAmt: pushProjAmt,
                    }}
                />
              </Fieldset>
            </> : ''
        }
        <Fieldset legend={'担保信息'} >
          <GuarenteeInformationInfo
              ref={instance => _this.guarenteeList = instance}
              param={{...state.extParams, readonly: state.readOnly}}
              reading={state.readOnly}/>
        </Fieldset>

        <Fieldset legend={'抵质押物信息'} >
          <Collateral
              ref={instance => _this.collateral = instance}
              param={{...state.extParams, readonly: state.readOnly}}
              reading={state.readOnly}/>
        </Fieldset>

        {/* <Fieldset legend={'文件资料'} >
            <FileInfo param = {{ projManageId : props.param.projManageId}}/>
          </Fieldset> */}

        <Fieldset legend={'其他信息'} >
          <OtherInfo
              ref={instance => _this.otherInfo = instance}
              param={{projManageId: props.param.projManageId, contractApplyId: props.param.contractApplyId}}
              reading={state.readOnly}/>
        </Fieldset>
      </div>
  );
};
defineExpose({
  saveAll,
});
</script>
<style lang="less"></style>
