<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;
const pageParam = JSON.parse(props.param.record.pageParam)

const ready = (processor) => {
  _this.processor = processor;
}

// 供应商申请页面保存
const applyTemporarilySave = (processor,param) =>{
  const SupplierAccessApply = processor.getSubRegionComponent('SupplierAccessApply');
  SupplierAccessApply.temporarilySave()
}

// 供应商审批页面保存
const approveTemporarilySave = (processor,param) =>{
  const SupplierAccessApprove = processor.getSubRegionComponent('SupplierAccessApprove');
  SupplierAccessApprove.temporarilySave()
}

//准入申请提交
const submitAccess = (processor,param) =>{
  const SupplierAccessApply = processor.getSubRegionComponent('SupplierAccessApply');
  SupplierAccessApply.submitAccess().then(()=>{
    invokeDetector(processor,param);
  }).catch(e=>{
    _this.$Message.error(e.message||'信息录入不完整或录入错误，请确认!');
  });
}

//信审岗提交同准入申请
const creditExaminerSubmitAccess = (processor,param) =>{
  const SupplierAccessApprove = processor.getSubRegionComponent('SupplierAccessApprove');
  SupplierAccessApprove.submitAccess().then(()=>{
    invokeDetector(processor,param);
  }).catch(e=>{
    _this.$Message.error(e.message||'信息录入不完整或录入错误，请确认!');
  });
}

//其它审批岗提交需风险探测
const otherSubmitAccess = (processor,param) =>{
  invokeDetector(processor,param);
}

const remove =()=>{
  //移除黑名单
}

//风险探测方法
const detcFilter =(detcList,flowType,taskDefkey)=>{
  const detectors = ['GRAYLIST','BLACKLIST']
  switch (flowType) {
    case 'apply':
      if(!(taskDefkey === 'SupplierAccessFlow_01' || taskDefkey === 'SupplierAccessFlow_04_01' || taskDefkey === 'SupplierAccessFlow_04_02' || taskDefkey === 'SupplierAccessFlow_04_03' || taskDefkey === 'SupplierAccessFlow_15')) {
        return detcList.filter(item => detectors.includes(item.itemCode));
      }
      break;
    case 'change':
      if(!(taskDefkey === 'SupplierAccessChangeFlow_01' || taskDefkey === 'SupplierAccessChangeFlow_04_01' || taskDefkey === 'SupplierAccessChangeFlow_04_02' || taskDefkey === 'SupplierAccessChangeFlow_04_03' || taskDefkey === 'SupplierAccessChangeFlow_15')) {
        return detcList.filter(item => detectors.includes(item.itemCode));
      }
      break;
  }
  return detcList
}

const creditReviewDetector = (processor, param) => {
  const flowType = pageParam.flowType;
  let detectorCode = '';
  switch (flowType) {
    case 'apply':
      detectorCode = 'SupplierAccessDetector';
      break;
    case 'change':
      detectorCode = 'SupplierAccessChangeDetector';
      break;
  }
  const paramsObj= {
    params: {
      suppAccessId: pageParam.suppAccessId,
      taskDefKey: param.workflowTask.taskDefKey,
      isPrecheck:true, //是否预检，预检时展示所有探测项
    },
    code: detectorCode,
    detcFilter: (detcList) => detcFilter(detcList, flowType,param.workflowTask.taskDefKey),
    customEvent: [
      {
        code: '黑名单校验',
        element: <Button type="primary" onclick={remove}>黑名单移除</Button>
      }
    ]
  };
  let modal = processor.openDetector(paramsObj,()=>{
    modal.close()
  });
}

const invokeDetector=(processor,param)=>{
  const flowType = pageParam.flowType;
  let detectorCode = '';
  switch (flowType) {
    case 'apply':
      detectorCode = 'SupplierAccessDetector';
      break;
    case 'change':
      detectorCode = 'SupplierAccessChangeDetector';
      break;
  }
  const paramsObj= {
    params: {
      suppAccessId: pageParam.suppAccessId,
      taskDefKey: param.workflowTask.taskDefKey,
    },
    code: detectorCode,
    detcFilter: (detcList) => detcFilter(detcList, flowType,param.workflowTask.taskDefKey),
    customEvent: [
      {
        code: '黑名单校验',
        element: <Button type="primary" onclick={remove}>黑名单移除</Button>
      }
    ]
  };
  let modal = processor.openDetector(paramsObj,()=>{
    TaskResolve.commit(param);
    modal.close()
  });
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const SupplierAccessProcessor = {
    applyTemporarilySave,
    approveTemporarilySave,
    submitAccess,
    creditExaminerSubmitAccess,
    otherSubmitAccess,
    creditReviewDetector
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const render = () => {
  return <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
  />;
}
defineExpose({
})
</script>
<style lang='less'>

</style>
