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
  const applyInfo = processor.getSubRegionComponent("SRApplyComment");

  applyInfo.contractInfoSaveWithoutValidate().then((data1) => {
    if (data1) {
      applyInfo.payAnotherInfoSaveWithoutValidate().then((data2) => {
        if (data2) {
          _this.$Message.success("保存成功");
        } else {
          _this.$Message.error("保存失败");
        }
      }).catch((error) => {
        _this.$Message.error(error.message || "保存失败");
      });
    } else {
      _this.$Message.error("保存失败");
    }
  }).catch((error) => {
    _this.$Message.error(error.message || "保存失败");
  });
};

const firstCommit = (processor, param) => {
  const applyInfo = processor.getSubRegionComponent("SRApplyComment");
  const hasLetterDocument = applyInfo.hasLetterDocument();
  if (hasLetterDocument) {
    applyInfo.contractInfoSave().then((data1) => {
      if (data1) {
        applyInfo.payAnotherInfoSave().then((data2) => {
          if (data2) {
            _this.$Message.success("保存成功");
            _this.$Modal.confirm({
              title: "提交确认",
              content: "请确认代付说明函是否正确？",
              onOk: () => {
                TaskResolve.commit(param);
              },
              onCancel: () => { },
            });
          } else {
            _this.$Message.error("保存失败");
          }
        }).catch((error) => {
          _this.$Message.error(error.message || "保存失败");
        });
      } else {
        _this.$Message.error("保存失败");
      }
    }).catch((error) => {
      _this.$Message.error(error.message || "保存失败");
    });
  } else {
    _this.$Message.error("未生成代付说明函！");
  }
};

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const PayAnotherApplyProcessor = { save, firstCommit };
  const { refresh } = props;
  const comment = _this.processor.getComment();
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
