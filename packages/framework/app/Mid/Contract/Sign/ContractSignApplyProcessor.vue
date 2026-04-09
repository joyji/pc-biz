<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import {Button} from '@amix/components'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})

const ready = (processor) => {
  _this.processor = processor;
}
const save = (processor,param) => {
  let contractSignInfo = _this.processor.getSubRegionComponent("contractSignInfo");
  return contractSignInfo.saveWithoutValidate()
}
const saveData = (processor,param) => {
  let contractSignInfo = _this.processor.getSubRegionComponent("contractSignInfo");
  return contractSignInfo.saveData()
}
const remove = (modal) =>{
  modal.close()
  _this.$flexTabs.open('黑名单管理', 'Cust/CustomerMana/BlackList');
}
const detcFilter = (detcList,taskDefKey) =>{
  if(taskDefKey !== 'ContractSignFlow_01'){
    detcList = detcList.filter(item => item.itemCode !== 'LicenseStatus' && item.itemCode !== 'OfflineSignSeal' && item.itemCode !== 'MiddleSignCodeCheck');
  }
  if(taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_03'){
    detcList = detcList.filter(item => item.itemCode !== 'OnlineSignDocument');
  }
  if(taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_03' && taskDefKey !== 'ContractSignFlow_06'){
    detcList = detcList.filter(item => item.itemCode !== 'OfflineSignDocument' && item.itemCode !== 'OtherPayPlanDetector');
  }
  if(taskDefKey !== 'ContractSignFlow_10'){
    detcList = detcList.filter(item => item.itemCode !== 'SealCodeDetector');
  }
  // 发起岗/信审岗位
  if (taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_04' && taskDefKey !== 'ContractSignFlow_04-1') {
    detcList = detcList.filter(item =>
        !(
            item.itemCode === 'IsFIrstCooperationValidate'
        )
    );
  }

  // 01-1项目经理提交 03 商务经办 06商务经办A节点
  if (taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_01-1' && taskDefKey !== 'ContractSignFlow_03' && taskDefKey !== 'ContractSignFlow_06') {
    detcList = detcList.filter(item =>
        !(
            item.itemCode === 'DeliveryAddrSettingAddrDetector' || item.itemCode === 'DeliveryAddrBusiAddrDetector' ||
            item.itemCode === 'VirtualScuccessDetector' || item.itemCode === 'PurchaseDetector' || item.itemCode === 'EquipStatusDetector'
        )
    );

  }

  if(taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_03' && taskDefKey !== 'ContractSignFlow_06'){
    detcList = detcList.filter(item => !(item.itemCode === 'SerialNumberInvoiceNoDetector'));
  }

  return detcList;
}
const submit = async (processor, param) => {
  _this.$openLoading()
  try {
    await saveData();
  _this.$closeLoading()

  }catch (e){
    _this.$Message.error(e.message||'保存失败');
  _this.$closeLoading()
    return;
  }
  const paramsObj = {
    params: {
      contractApplyId: param.contractApplyId,
      taskDefKey:param.workflowTask.taskDefKey,
    },
    code: 'SubmitContractSignApply',
    detcFilter:(detcList)=>detcFilter(detcList,param.workflowTask.taskDefKey),
    customEvent:[
      {
        code:'黑名单校验',
        element:<Button type="primary" onClick={()=>remove(detectorModal)}>黑名单移除</Button>
      }
    ]
  };
  let detectorModal = processor.openDetector(paramsObj,()=>{
    detectorModal.close()
    TaskResolve.commit(param)
  });
}
const beforeSubmit = (param) => {
  return new Promise((resolve, reject) => {
    if (param.workflowTask.taskDefKey == 'ContractSignFlow_03' || param.workflowTask.taskDefKey == 'ContractSignFlow_06') {
      _this.$rest.post('/contractSign/queryContractContrastMessage',{
        'contractId': param.workflowTask.workflowProc.pageParam.contractId,
        'procId': param.workflowTask.procId
      }).then(res=>{
        if(res.code==='00000000'&&res.data){
          _this.$Message.warning("三方数据不满足，请提交信审审核");
          _this.processor.setComment(res.data)
          resolve()
        }else{
          _this.processor.setComment("")
          resolve()
        }
      }).catch(e=>{
        _this.$Message.error(e.message)
        resolve()
      })
    } else {
      resolve()
    }
  })

}
const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const ContractSignApplyProcessor = {
    save,
    submit,
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment: comment,
    common: _this.processor,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const render = () => {
  return (
      <WorkflowTaskProcessor
          buttonClick={buttonClick}
          forceRenderTabs={['contractSignInfo']}
          ready={ready}
          param={props.param}
          beforeSubmit={beforeSubmit}
      />
  );
}
defineExpose({
  save,
  submit,
})
</script>
<style lang='less'>

</style>
