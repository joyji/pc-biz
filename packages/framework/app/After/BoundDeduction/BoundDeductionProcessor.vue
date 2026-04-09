<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;
const ready = (processor) => {
  _this.processor = processor;
}
const handleSave = (processor, param) => {
  const otherInfo = _this.processor.getSubRegionComponent("OtherInfo");
  const currentRentBackDetailList = otherInfo.getCurrentRentBackDetailList();// 本次租金回笼明细数据
  _this.$rest.post('/bounddeduction/save', {
    "boundDeuctionId": props.param.record.boundDeuctionId ? props.param.record.boundDeuctionId : props.param.record.objectId,
    "rent": currentRentBackDetailList,
  }, null, 'after').then(() => {
    _this.$Message.success("保存成功");

  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}

const detcFilter = (detcList, taskDefKey) => {
  return detcList;
}
const handleSubmit = (processor, param) => {
  const otherInfo = _this.processor.getSubRegionComponent("OtherInfo");
  const currentRentBackDetailList = otherInfo.getCurrentRentBackDetailList();// 本次租金回笼明细数据
  _this.$rest.post('/bounddeduction/save', {
    "boundDeuctionId": props.param.record.boundDeuctionId ? props.param.record.boundDeuctionId : props.param.record.objectId,
    "rent": currentRentBackDetailList,
  }, null, 'after').then(() => {
    // 保存成功后弹风险探测，探测成功后提交流程
    const paramsObj = {
      params: {
        boundDeuctionId: props.param.record.boundDeuctionId ? props.param.record.boundDeuctionId : props.param.record.objectId
      },
      code: 'BoundDeuctionApply',
      detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
      customEvent: [

      ]
    };
    const detectorModal = processor.openDetector(paramsObj, () => {
      TaskResolve.commit(param);
      detectorModal.close()
    });

  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}
const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const BoundDeductionProcessor = {
    handleSave,
    handleSubmit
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
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} resourceUrl={_this.resourceUrl} summaryUrl={_this.summaryUrl}
    feedbackStatusUrl={_this.feedbackStatusUrl} />;
}
defineExpose({
  handleSave,
  handleSubmit
})
</script>
