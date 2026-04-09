<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import { nextTick } from "vue";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

onMounted(() => {
  console.log("诉讼用章Processor·······")
  console.log(props.param)

})
const ready = (processor) => {
  _this.processor = processor;
}
const handleSave = (processor, param) => {
  console.log("保存")
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const baseInfo = Detail.getBaseInfo()
  const relationData = Detail.getRelationData()
  _this.$rest.post('/lawsuitstamp/save', {
    "data": {
      "lawsuitStamp": baseInfo,
      "relations": relationData
    }

  }, null, 'after').then(() => {
    _this.$Message.success("操作成功");


  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}
const detcFilter = (detcList, taskDefKey) => {

  return detcList;
}

const handleSubmit = (processor, param) => {
  console.log("提交")
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const baseInfo = Detail.getBaseInfo()
  const paramsObj = {
    params: {
      objectId: param.record.stampId ? param.record.stampId : param.record.objectId,
    },
    code: 'LawsuitstampApprove',
  };
  if (baseInfo.reason === null || baseInfo.reason === undefined) {
    _this.$Message.error("信息录入不完整或录入有误，请检查。");
    Detail.validateInfo()
    return;
  }
  if (baseInfo.needFinAudit === null || baseInfo.needFinAudit === undefined) {
    _this.$Message.error("信息录入不完整或录入有误，请检查。");
    Detail.validateInfo()
    return;
  }

  const contractList = Detail.getContractList()
  if (contractList === null || contractList === undefined || contractList.length === 0){
    _this.$Message.error("无用印合同信息，请核验。");
    return;
  }

  const relationData = Detail.getRelationData()
  if (relationData === null || relationData === undefined || relationData.length === 0){
    _this.$Message.error("无用印案件信息，请核验。");
    return;
  }

  _this.$rest.post('/lawsuitstamp/save', {
    "data": {
      "lawsuitStamp": baseInfo,
      "relations": relationData
    }

  }, null, 'after').then(() => {
      const modal = processor.openDetector(paramsObj, () => {
        TaskResolve.commit(param);
        modal.close();
        FileReviewInfo.indexRefresh();
      });
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}


// 点对点退回
const handleBackFrontBySteps  = (processor, param) => {
  _this.$rest.get('/blaf/common/backFrontCheckSignStatus/' + param?.record.objectId + '/LAWSUIT_STAMP/LAWSUIT_STAMP', {}, null, 'after').then(res => {
    if (res.code ==='00000000' && res.data) {
      TaskResolve.backFrontBySteps(param);
    } else {
      _this.$Message.error('当前流程中存在推送客户签约中/已签约的合同，如需退回，请先撤销签约')
    }
  }).catch(err => {
    console.log('error', err)
    _this.$Message.error(err.message)
  });
}


const handleFinalSubmit = (processor, param) => {

  const Detail = _this.processor.getSubRegionComponent("Detail");
  const paramsObj = {
    params: {
      stampId: param?.record.objectId
    },
    code: 'LawsuitstampFinalApprove',
  };

  const contractList = Detail.getContractList();
  // 2. 检查是否存在客户签约未完成的记录
  const hasIncompleteSign = (contractList || []).some(record => {
    // 判断“签约完成”条件
    const isSignComplete = record.thirdSignCount === 0 || (record.thirdSignCount > 0 && record.thirdSignCount === record.thirdCompleteCount);

    return record.signPass === "Esign" && !isSignComplete;
  });
  if (hasIncompleteSign) {
    _this.$Message.error("客户尚未签约完成，不能提交。");
    return;
  }

  const detectorModal = processor.openDetector(paramsObj, () => {
    TaskResolve.commit(param)
    detectorModal.close()
  });


};

const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const LawsuitStampProcessor = {
    handleSave,
    handleSubmit,
    handleFinalSubmit,
    handleBackFrontBySteps
  }
  const comment = _this.processor.getComment()

  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: _this.processor,
    callBack: () => {
      _this.$flexTabs.close(props.param.__id)
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
  handleSave,
  handleSubmit,
  handleFinalSubmit,
  handleBackFrontBySteps
})
</script>
