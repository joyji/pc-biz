<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import PayApplyBasicInfo from './BaseInfo/PayApplyBasicInfo.vue';
import PayApplyFollowMattersInfo from './BaseInfo/PayApplyFollowMattersInfo.vue';
import PayApplyRiskExposureInfo from './BaseInfo/PayApplyRiskExposureInfo.vue';
import PayApplyFinancingList from './BaseInfo/PayApplyFinancingList.vue';

const attrs = useAttrs();

const props = defineProps(['param', 'readOnly']);
const taskDefKey = props.param?.workflowTask?.taskDefKey;

const _this = getCurrentInstance().proxy;
const state = reactive({ contractApplyId: null });

const getContractApplyId = (contractApplyId) => {
  state.contractApplyId = contractApplyId;
}

const saveData = () => {
  return Promise.all([_this.payApplyBasicInfo.saveData(), _this.payApplyFollowMattersInfo.saveData()]);
}


const saveWithoutValidate = () => {
  return Promise.all([_this.payApplyBasicInfo.saveWithoutValidate(), _this.payApplyFollowMattersInfo.saveWithoutValidate()]);
}
/** 获取合同的承租人和实控人 */
const getCustIdAndActualControllerId = () => {
  let custIds = [];
  custIds.push(_this.payApplyBasicInfo.getCustId && _this.payApplyBasicInfo.getCustId());
  custIds.push(_this.payApplyBasicInfo.getActualControllerId && _this.payApplyBasicInfo.getActualControllerId());
  return custIds;
}


const render = () => {
  return (
    <div>
      <Fieldset legend={"基本信息"} showArrow={true}>
        <PayApplyBasicInfo
          ref={instance => _this.payApplyBasicInfo = instance}
          contractId={props.param?.contractId}
          payId={props.param?.payId}
          stage={props.param?.stage}
          taskDefKey={props.param?.workflowTask?.taskDefKey}
          getContractApplyId={getContractApplyId}
          readOnly={true}
        />
      </Fieldset>
      <Fieldset legend={"投放计划明细"} showArrow={true}>
        <PayApplyFinancingList
          contractId={props.param?.contractId}
          payId={props.param?.payId}
          stage={props.param?.stage}
          taskDefKey={props.param?.workflowTask?.taskDefKey}
          readOnly={true}
        />
      </Fieldset>
      <Fieldset legend={"跟踪事项信息"} showArrow={true}>
        <PayApplyFollowMattersInfo
          ref={instance => _this.payApplyFollowMattersInfo = instance}
          followId={props.param?.followId}
          contractId={props.param?.contractId}
          stage={props.param?.stage}
          taskDefKey={props.param?.workflowTask?.taskDefKey}
          readOnly={true}
        />
      </Fieldset>
      {taskDefKey !== 'PayApplyFlow_04' && taskDefKey !== 'PayApplyFlow_04-1' &&
        <Fieldset legend={"客户风险敞口信息"} showArrow={true}>
          <PayApplyRiskExposureInfo
            contractId={props.param?.contractId}
            payId={props.param?.payId}
            readOnly={props.readOnly}
            getCustIdAndActualControllerId={getCustIdAndActualControllerId}
          />
        </Fieldset>}
    </div>
  )
}
defineExpose({
  saveData,
  saveWithoutValidate
})
</script>
