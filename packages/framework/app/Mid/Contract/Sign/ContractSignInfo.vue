<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import ContractBaseInfo from "./ContractBaseInfo.vue";
import ContractFollowInfo from "./ContractFollowInfo.vue";
import ContractSignReportInfo from "./ContractSignReportInfo.vue";
import ContractSealList from './ContractSealList.vue';
import ContractDocumentList from './ContractDocumentList.vue';
import ContractDocumentSingleList from './ContractDocumentSingleList.vue';
import {reactive} from "vue";

let _this  = getCurrentInstance().proxy

const props = defineProps(['param','readOnly'])
const state = reactive({
  loading:true,
  docmentShow:false,
  docmentSingleShow:false,
})
const contractBaseInfoRef = ref('')
const contractFollowInfoRef = ref('')
const contractSignReportInfoRef = ref('')
const contractDocumentListRef1 = ref('')
const contractDocumentListRef2 = ref('')
const contractDocumentSingleListRef1 = ref('')
const contractDocumentSingleListRef2 = ref('')

onMounted(() => {
  genData()
})
const genData =async () =>{
  state.loading = true
  state.docmentShow =(await _this.$rest.get('/contractSign/showCancelDocument', {contractId:props.param.contractId},undefined,"mid")).data;
  state.docmentSingleShow = (await _this.$rest.get('/contractSign/showCancelDocumentSingle', {contractId:props.param.contractId},undefined,"mid")).data;
  state.loading = false;

}

const saveData = ()=>{
  return new Promise((resolve,reject)=>{
    Promise.all([
      contractBaseInfoRef.value.saveData(),
      contractFollowInfoRef.value.saveData(),
      contractSignReportInfoRef.value.saveData()
    ]).then(res=>{
      resolve()
    }).catch(e=>{
      reject(e)
    })
  })
}

const saveWithoutValidate = ()=>{
  return new Promise((resolve,reject)=>{
    Promise.all([
      contractBaseInfoRef.value.saveWithoutValidate(),
      contractFollowInfoRef.value.saveWithoutValidate(),
      contractSignReportInfoRef.value.saveWithoutValidate()
    ]).then(res=>{
      _this.$Message.info('保存成功');
      resolve()
    }).catch(e=>{
      _this.$Message.error(e.message == undefined?'保存失败':e.message);
    })
  })
}

const tableRefreshAll =async () => {
  let documentShow=(await _this.$rest.get('/contractSign/showCancelDocument', {contractId:props.param.contractId},undefined,"mid")).data;
  let docmentSingleShow = (await _this.$rest.get('/contractSign/showCancelDocumentSingle', {contractId:props.param.contractId},undefined,"mid")).data;
  if(state.docmentShow&& documentShow){
    contractDocumentListRef2.value&&contractDocumentListRef2.value.tableRefresh&&contractDocumentListRef2.value.tableRefresh()
  }
  if(state.docmentSingleShow && docmentSingleShow){
    contractDocumentSingleListRef2.value&&contractDocumentSingleListRef2.value.tableRefresh&&contractDocumentSingleListRef2.value.tableRefresh()
  }
  state.docmentShow = documentShow
  state.docmentSingleShow = docmentSingleShow
  contractDocumentListRef1.value&&contractDocumentListRef1.value.tableRefresh&&contractDocumentListRef1.value.tableRefresh()
  contractDocumentSingleListRef1.value&&contractDocumentSingleListRef1.value.tableRefresh&&contractDocumentSingleListRef1.value.tableRefresh()


}

const getLesseeName= () => {
  return contractBaseInfoRef.value.getData().custName
}
const render = () => {
  if(state.loading){
    return null;
  }
  return (<div>
          <Fieldset legend="基本信息"  showArrow={false}>
            <ContractBaseInfo contractApplyId={props.param.contractApplyId} contractId={props.param.contractId} taskDefKey={props.param.workflowTask.taskDefKey} ref={contractBaseInfoRef} readOnly={props.readOnly}/>
          </Fieldset>
          <Fieldset legend="线下用印申请"  showArrow={false}>
            <ContractSealList contractApplyId={props.param.contractApplyId} taskDefKey={props.param.workflowTask.taskDefKey} readOnly={props.readOnly}/>
          </Fieldset>
          <Fieldset legend="签约清单"  showArrow={false}>
            <Fieldset legend="签约合同文件清单"  showArrow={false}>
              <ContractDocumentList contractId={props.param.contractId} taskDefKey={props.param.workflowTask.taskDefKey} ref={contractDocumentListRef1} dataSource='mainSign' tableRefreshAll={tableRefreshAll} getLesseeName={getLesseeName} readOnly={props.readOnly}/>
            </Fieldset>
            {state.docmentShow? <Fieldset legend="撤销合同文件清单"  showArrow={false}>
              <ContractDocumentList contractId={props.param.contractId} taskDefKey={props.param.workflowTask.taskDefKey} ref={contractDocumentListRef2} dataSource='mainCancel' tableRefreshAll={tableRefreshAll} getLesseeName={getLesseeName} readOnly={props.readOnly}/>
            </Fieldset>:''}
          </Fieldset>
          <Fieldset legend="单方文件清单"  showArrow={false}>
            <Fieldset legend="生效单方文件清单"  showArrow={false}>
              <ContractDocumentSingleList contractId={props.param.contractId} taskDefKey={props.param.workflowTask.taskDefKey} ref={contractDocumentSingleListRef1} dataSource='danFangSign' tableRefreshAll={tableRefreshAll} getLesseeName={getLesseeName} readOnly={props.readOnly}/>
            </Fieldset>
            {state.docmentSingleShow?<Fieldset legend="撤销单方文件清单"  showArrow={false}>
              <ContractDocumentSingleList contractId={props.param.contractId} taskDefKey={props.param.workflowTask.taskDefKey} ref={contractDocumentSingleListRef2} dataSource='danFangCancel' tableRefreshAll={tableRefreshAll} getLesseeName={getLesseeName} readOnly={props.readOnly}/>
            </Fieldset>:''}
          </Fieldset>
          <Fieldset legend="跟踪信息"  showArrow={false}>
            <ContractFollowInfo contractApplyId={props.param.contractApplyId} ref={contractFollowInfoRef} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'ContractSignFlow_01'} />
          </Fieldset>
          <Fieldset legend="签约报告"  showArrow={false}>
              <ContractSignReportInfo contractApplyId={props.param.contractApplyId} ref={contractSignReportInfoRef} readOnly={props.readOnly || props.param.workflowTask.taskDefKey !== 'ContractSignFlow_01'}/>
          </Fieldset>
    </div>
      );
}
defineExpose({
  saveData,
  saveWithoutValidate,
  getLesseeName,
})
</script>

<style lang="less"> 

</style>
