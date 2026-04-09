<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from "../../../appframe/Common/Workflow/WorkflowTaskProcessor";
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";


// let _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;
const ready = (processor) => {
  _this.processor = processor;
}

// 提交
const handleSubmit = (processor, param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam;
  const otherInfo = _this.processor.getSubRegionComponent("InvoiceChangeSingle");
  const currentRentBackDetailList = otherInfo.getInvoiceData();
  const currentInfoData = otherInfo.getInfoData();
  if (param.record.taskDefKey === 'InvoiceChangeSingle_01') {
    _this.$rest.post('/InvoiceChange/save', {
      "applyId": pageParam.applyId,
      "data": currentRentBackDetailList,
      "settingData": currentInfoData,// 上半部分的数据
      "operationType":'commit',
      contractNo: props.contractNo
    }, null, 'after').then((res) => {
      if (res.code === "1") {
        _this.$Message.error('开票信息变更中，未添加需要变更的信息，请添加');
        return;
      }
      TaskResolve.commit(param);
    }).catch(e => {
      _this.$Message.error(e.message);
    });
  }else {
    TaskResolve.commit(param);
  }
}

// 保存
const handlerSave = (processor, param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam;
  const otherInfo = _this.processor.getSubRegionComponent("InvoiceChangeSingle");
  const currentRentBackDetailList = otherInfo.getInvoiceData();
  const currentInfoData = otherInfo.getInfoData();
  _this.$rest.post('/InvoiceChange/save', {
    "applyId": pageParam.applyId,
    "data": currentRentBackDetailList,
    "settingData": currentInfoData,// 上半部分的数据
    "operationType":'save'
  }, null, 'after').then((res) => {
    if (res.code === "1") {
      _this.$Message.error('保存失败');
    } else {
      _this.$Message.success('保存成功');
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}
const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const InvoiceChangeProcessor = {
    handleSubmit,
    handlerSave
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
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
  handleSubmit,
  handlerSave
})
</script>