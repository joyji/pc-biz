<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import WorkflowTaskProcessor from "../../../../appframe/Common/Workflow/WorkflowTaskProcessor";
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(["param"]);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const ready = (processor) => {
  _this.processor = processor;
};

const save = (processor, param) => {
  //预留口子
};
/** 首岗提交 */
const firstCommit = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent("SRApplyComment");
  applyInfo.checkCommit().then(() => {
    applyInfo.warnCheck().then((result) => {
      if (result.code === '00000000') {
        TaskResolve.commit(param);
      } else {
        _this.$Modal.confirm({
          title: '提交确认',
          content: result.msg,
          onOk: () => {
            TaskResolve.commit(param);
          },
          onCancel: () => {
          }
        })
      }
    }).catch((error) => {
      _this.$Message.error(error.message || error);
    });
  }).catch((error) => {
    _this.$Message.error(error.message || error);
  });
};

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const InvoiceSpecialApplyProcessor = { save, firstCommit };
  const { refresh } = props;
  let comment = _this.processor.getComment();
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
  btn.action.includes("=>") ? eval(btn.action)() : eval(btn.action);
};

const render = () => {
  return (
    <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />
  );
};
</script>
