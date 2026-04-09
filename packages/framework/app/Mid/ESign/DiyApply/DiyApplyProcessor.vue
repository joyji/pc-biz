<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import { detectProcessor } from '../../../../src/pages';

import { Detector } from "@amix/components"


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});

onMounted(() => {
});

const ready = (processor) => {
  _this.processor = processor;
}

// 保存
const handleSave = (processor, param) => {
  const diyApplyBaseInfo = _this.processor.getSubRegionComponent("DiyApplyBaseInfo");
  if (diyApplyBaseInfo) {
    diyApplyBaseInfo.handleSave();
  }
}

// 保存并提交
const handleSaveSubmit = (processor, param) => {
  let pageParam = param.workflowTask.workflowProc.pageParam
  // _this.param.workflowTask.taskDefKey
  const diyApplyBaseInfo = _this.processor.getSubRegionComponent("DiyApplyBaseInfo");
  if (diyApplyBaseInfo) {
    diyApplyBaseInfo.handleSave(() => {
      _this.SubmitParam = param;
      // 01岗或者05发起岗加风险探测器
      if (param.workflowTask.taskDefKey === '_01') {
        const paramsObj = {
          params: {
            diyApplyId: pageParam?.diyApplyId
          },
          code: 'DiyApply',
        };
        let modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close()
        });
      } else if (param.workflowTask.taskDefKey === '_05') {
        const paramsObj = {
          params: {
            diyApplyId: pageParam?.diyApplyId
          },
          code: 'DiyApplyStart',
        };
        let modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close()
        });
      } else if (param.workflowTask.taskDefKey === '_08') {
        const paramsObj = {
          params: {
            diyApplyId: pageParam?.diyApplyId
          },
          code: 'DiySealApply',
        };
        let modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close()
        });
      } else {
        TaskResolve.commit(param);
      }
    });

  }
}

const buttonClick = (btn,params) => {
  const processor = _this.processor;
  const DiyApplyProcessor = {
    handleSave,
    handleSaveSubmit
  }
  let comment = _this.processor.getComment()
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
      _this.$flexTabs.close(param.__id);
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
  handleSaveSubmit
})
</script>
<style lang='less'></style>