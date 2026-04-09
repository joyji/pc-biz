<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const ready = (processor) => {
  _this.processor = processor;
}

const save = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent('SRRedRushApplyInfo');

  applyInfo.saveData().then(data => {
    _this.$Message.success('保存成功！');
  }).catch(error => {
    _this.$Message.error(error.message);
  })
}

// 首岗提交
const firstCommit = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent('SRRedRushApplyInfo');

  const isChooseData = applyInfo.isChooseData();
  if (isChooseData) {
    applyInfo.existInvoiceTask().then(data => {
      if (data.code === '00000000') {
        saveAndCommit(processor, param);
      } else {
        _this.$Modal.confirm({
          title: "红冲确认",
          content: data.msg,
          onOk: () => {
            saveAndCommit(processor, param);
          },
          onCancel: () => { },
        });
      }
    }).catch(error => {
      _this.$Message.error(error.message);
    })
  }
}

const saveAndCommit = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent('SRRedRushApplyInfo');

  applyInfo.saveData().then(data => {
    _this.$Message.success('保存成功！');
    TaskResolve.commit(param);
  }).catch(error => {
    _this.$Message.error(error.message);
  })
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const RedRushApplyProcessor = { firstCommit, save };
  const { refresh } = props;
  const comment = _this.processor.getComment()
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
    },
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const render = () => {
  return (
    <WorkflowTaskProcessor
      buttonClick={buttonClick}
      ready={ready}
      param={props.param}
    />
  )
}
</script>
