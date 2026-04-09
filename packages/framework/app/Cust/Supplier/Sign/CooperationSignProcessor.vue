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

// 合作签约申请页面保存
const applyTemporarilySave = (processor,param) =>{
  const CoopSignApply = processor.getSubRegionComponent('CoopSignApply');
  CoopSignApply.temporarilySave()
}

// 合作签约审批页面保存
const approveTemporarilySave = (processor,param) =>{
  const CoopSignApprove = processor.getSubRegionComponent('CoopSignApprove');
  CoopSignApprove.temporarilySave()
}

// 合作签约申请提交
const submitCoopSign = (processor,param) =>{
  const CoopSignApply = processor.getSubRegionComponent('CoopSignApply');
  CoopSignApply.submitCoopSign().then(()=>{
    invokeDetector(processor,param);
  }).catch(e=>{
    _this.$Message.error(e.message||'信息录入不完整或录入错误，请确认!');
  });

}

//商务岗提交同合作签约申请
const bizExaminerSubmitAccess = (processor,param) =>{
  const CoopSignApprove = processor.getSubRegionComponent('CoopSignApprove');
  CoopSignApprove.submitCoopSign().then(()=>{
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
const detcFilter =(detcList,taskDefkey)=>{
  const all = ['BLACKLIST','GRAYLIST','JudgeSameSignAs'];
  const first = ['SealApplication','SignOrder','SignerInfo','SignatoryStamp','BLACKLIST','GRAYLIST','JudgeSameSignAs','SignSubject'];
  const detectors08 = ['ContractSign','BLACKLIST','GRAYLIST','JudgeSameSignAs','SealApplication','SignSubject']
  const detectors09 = ['GenerateSealCode','BLACKLIST','GRAYLIST','JudgeSameSignAs','SealCodeUse','SealApplication','SignSubject'];
  if(taskDefkey === 'CooperationSignFlow_01') {
    return detcList.filter(item => first.includes(item.itemCode));
  }else if(taskDefkey === 'CooperationSignFlow_08') {
    return detcList.filter(item => detectors08.includes(item.itemCode));
  }else if(taskDefkey === 'CooperationSignFlow_09') {
    return detcList.filter(item => detectors09.includes(item.itemCode));
  }
  return detcList.filter(item => all.includes(item.itemCode));
}

const creditReviewDetector = (processor, param) => {
  const paramsObj= {
    params: {
      suppAccessId: pageParam.suppAccessId,
      suppCoopSignId: pageParam.suppCoopSignId,
      isPrecheck:true, //是否预检，预检时展示所有探测项
    },
    code: 'CoopSignDetector',
    detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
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
  const paramsObj= {
    params: {
      suppAccessId: pageParam.suppAccessId,
      suppCoopSignId: pageParam.suppCoopSignId,
    },
    code: 'CoopSignDetector',
    detcFilter: (detcList) => detcFilter(detcList, param.workflowTask.taskDefKey),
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
  const CooperationSignProcessor = {
    applyTemporarilySave,
    approveTemporarilySave,
    submitCoopSign,
    bizExaminerSubmitAccess,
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
