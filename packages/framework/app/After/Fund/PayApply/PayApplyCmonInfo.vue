<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import PayApplyBasicInfo from './BaseInfo/PayApplyBasicInfo.vue';
import PayApplyScheduleList from './BaseInfo/PayApplyScheduleList.vue';
import PayApplyRentList from './BaseInfo/PayApplyRentList.vue';
import PayApplyFinancingList from './BaseInfo/PayApplyFinancingList.vue';
import PayApplyFollowMattersInfo from './BaseInfo/PayApplyFollowMattersInfo.vue';
import ZDAndHFReportList from "../../../Public/Risk/ZDAndHFReportList.vue";
import { onUnmounted } from 'vue';


const attrs = useAttrs();

const props = defineProps(['param', 'readOnly']);

const _this = getCurrentInstance().proxy;
const insThis = {}
const state = reactive({ contractApplyId: null });

const getContractApplyId = (contractApplyId) => {
  state.contractApplyId = contractApplyId;
}

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const saveData = () => {
  return Promise.all([insThis.payApplyBasicInfo.saveData(), insThis.payApplyFollowMattersInfo.saveData()]);
}


const saveWithoutValidate = () => {
  return Promise.all([insThis.payApplyBasicInfo.saveWithoutValidate(), insThis.payApplyFollowMattersInfo.saveWithoutValidate()]);
}

const render = () => {
  return (
    <div>
      <Fieldset legend={"基本信息"} showArrow={true}>
        <PayApplyBasicInfo
          ref={instance => insThis.payApplyBasicInfo = instance}
          contractId={props.param?.contractId}
          payId={props.param?.payId}
          stage={props.param?.stage}
          taskDefKey={props.param?.workflowTask?.taskDefKey}
          getContractApplyId={getContractApplyId}
          readOnly={props.readOnly}
        />
      </Fieldset>
      <Fieldset legend={"资金收付计划"} showArrow={true}>
        {state.contractApplyId &&
          <PayApplyScheduleList
            contractApplyId={state.contractApplyId}
            contractId={props.param?.contractId}
            payId={props.param?.payId}
            stage={props.param?.stage}
            readOnly={props.readOnly}
          />}
      </Fieldset>
      <Fieldset legend={"租金回笼计划"} showArrow={true}>
        <PayApplyRentList
          contractApplyId={state.contractApplyId}
          contractId={props.param?.contractId}
          payId={props.param?.payId}
          stage={props.param?.stage}
          readOnly={props.readOnly}
        />
      </Fieldset>
      <Fieldset legend={"投放计划明细"} showArrow={true}>
        <PayApplyFinancingList
          contractId={props.param?.contractId}
          payId={props.param?.payId}
          stage={props.param?.stage}
          taskDefKey={props.param?.workflowTask?.taskDefKey}
          readOnly={props.readOnly}
        />
      </Fieldset>
      <Fieldset legend={"跟踪事项信息"} showArrow={true}>
        <PayApplyFollowMattersInfo
          ref={instance => insThis.payApplyFollowMattersInfo = instance}
          followId={props.param?.followId}
          contractId={props.param?.contractId}
          stage={props.param?.stage}
          taskDefKey={props.param?.workflowTask?.taskDefKey}
          readOnly={props.readOnly}
        />
      </Fieldset>
      <Fieldset legend={"中登信息"} showArrow={true}>
        <ZDAndHFReportList
          procId={props.param?.procId ? props.param?.procId :props.param?.workflowTask?.procId}
          param={props.param}
          readOnly={props.readOnly}
          showHF={false}
        />
      </Fieldset>
    </div>
  )
}
defineExpose({
  saveData,
  saveWithoutValidate
})
</script>
