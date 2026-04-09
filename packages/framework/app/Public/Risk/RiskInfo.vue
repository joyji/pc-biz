<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import CreditReportList from "./CreditReportList";
import ZDAndHFReportList from "./ZDAndHFReportList";
import TripartiteReportList from "./TripartiteReportList";
import TaxReportList from "./TaxReportList";
import RiskInformationInfo from './RiskInformationInfo'
import { onUnmounted, reactive } from "vue";

const props = defineProps(["param", "readOnly","getSubRegionComponent","showHF"]);
console.log("props", props);
const justShowZd = props?.param?.workflowTask?.taskDefKey && ['ContractIssueFlow', 'ContractChangeFlow'].filter(i => props?.param?.workflowTask?.taskDefKey.indexOf(i) >= 0).length > 0
const creditReportListRef = ref(null);
const zDAndHFReportListRef = ref(null);
// 保存（功能正常，打开注释可以使用）
let riskInformationInfoRef = ref({})
let tripartiteReportListRef = ref(null);
let taxReportListRef = ref(null);

const state = reactive({
  loading:true,
  renderSucess:{
    creditReportListFlag:false,
    zDAndHFReportListFlag:false,
    tripartiteReportListFlag:false,
    taxReportListFlag:false
  }
})

onUnmounted(()=>{
  Object.keys(state).map(key => {
    state[key] = null
  })
  creditReportListRef.value = null;
  zDAndHFReportListRef.value = null
  riskInformationInfoRef.value = null;
  tripartiteReportListRef.value = null;
  taxReportListRef.value = null;
})

const getNumber = (type) => {
  state.renderSucess[type] = true
  if(!justShowZd&&Object.values(state.renderSucess).every(it=>!!it)){
    state.loading = false
  }else if(justShowZd&&state.renderSucess.zDAndHFReportListFlag){
    state.loading = false

  }
}

const refreshTripartiteReportList = () =>{
  tripartiteReportListRef.value.refresh()
}
const render = () => {
  return (
      <Spin spinning={state.loading}>

        {!justShowZd?<Fieldset legend={"征信报告"} showArrow={true}>
          <CreditReportList
              ref={creditReportListRef}
              procId={props.param?.procId}
              readOnly={props.readOnly}
              param={props.param}
              getSubRegionComponent={props.getSubRegionComponent}
              taskDefKey={props.param.workflowTask.taskDefKey}
              getNumber={getNumber}
          />
        </Fieldset>:null}
        <Fieldset legend={"法诉/中登查询"} showArrow={true}>
          <ZDAndHFReportList
              ref={zDAndHFReportListRef}
              procId={props.param?.procId}
              readOnly={props.readOnly}
              param={props.param}
              getAllData={getAllData}
              threetableRefresh={threetableRefresh}
              getSubRegionComponent={props.getSubRegionComponent}
              getNumber={getNumber}
              showHF={props.showHF}

          />
        </Fieldset>
        {!justShowZd?<Fieldset legend={"三方数据查询"} showArrow={true}>
          <TripartiteReportList
              ref={tripartiteReportListRef}
              procId={props.param?.procId}
              readOnly={props.readOnly}
              param={props.param}
              getSubRegionComponent={props.getSubRegionComponent}
              getNumber={getNumber}
          />
        </Fieldset>:null}
        {!justShowZd?<Fieldset legend={"税务信息查询"} showArrow={true}>
          <TaxReportList
              ref={taxReportListRef}
              procId={props.param?.procId}
              readOnly={props.readOnly}
              param={props.param}
              getNumber={getNumber}
          />
        </Fieldset>:null}
        {
          !justShowZd && (props.param.ObjectType === "PROJ_CREDIT" || props.param.ObjectType === "PROJ_CREDIT_MODIFY" || props.param.ObjectType === "PAY_APPLY_FLOW"||props.param.workflowTask.taskDefKey==='manageCreditFlowXXXX') ?
              <Fieldset legend={"风险模型"} showArrow={true}>
                <RiskInformationInfo ref={riskInformationInfoRef}
                                     procId={props.param?.procId}
                                     readOnly={props.readOnly}
                                     getSubRegionComponent={props.getSubRegionComponent}
                                     taskDefKey={props.param.workflowTask.taskDefKey}
                />
              </Fieldset> : null
        }

      </Spin>
  );
};


// 保存 // 提交
const tempSave = (isSubmit=false,isCalculate) => {
  return riskInformationInfoRef?.value?.tempSave(false,isSubmit,isCalculate);
}
const checkRiskInfo = (cb) => {
  riskInformationInfoRef && riskInformationInfoRef.value.checkRiskInfo(cb);
}
const getAllData = () =>{
  return tripartiteReportListRef?.value?.getAllData() || [];
}
const threetableRefresh=()=>{
  return tripartiteReportListRef?.value?.refresh()
}
const refresh = () =>{
  creditReportListRef.value.refresh();
  zDAndHFReportListRef.value.refresh();
  tripartiteReportListRef.value.refresh();
  taxReportListRef.value.refresh();
}

const refreshRiskModelInfo = () =>{
  riskInformationInfoRef.value&&riskInformationInfoRef.value.refresh&&riskInformationInfoRef.value.refresh()
}
defineExpose({
  checkRiskInfo,
  tempSave,
  refresh,
  refreshRiskModelInfo,
})
</script>
<style lang="less"></style>
  