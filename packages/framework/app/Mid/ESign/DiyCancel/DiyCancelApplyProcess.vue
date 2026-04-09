<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import { detectProcessor } from '../../../../src/pages';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});

onMounted(() => {
});

const ready = (processor) => {
  _this.processor = processor;
}

const handleSave = (processor, param) => {
  const diyCancelBaseInfo = _this.processor.getSubRegionComponent("DiyCancelBaseInfo");
  if (diyCancelBaseInfo) {
    diyCancelBaseInfo.handleSave();
  }
}

const handleSaveSubmit = (processor, param) => {
  let pageParam = param.workflowTask.workflowProc.pageParam
  const diyCancelBaseInfo = _this.processor.getSubRegionComponent("DiyCancelBaseInfo");
  if (diyCancelBaseInfo) {
    if (param.workflowTask.taskDefKey === '_01') {
      diyCancelBaseInfo.handleSave(() => {
        const paramsObj = {
          params: {
            diyCancelApplyId: pageParam?.diyCancelApplyId
          },
          code: 'DiyCancelApply',
        };
        let modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close()
        });
      });
    } else {
      TaskResolve.commit(param);
    }
  };
}

const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const DiyCancelApplyProcessor = {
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
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param}  />;
}
defineExpose({
  handleSave,
  handleSaveSubmit
})
</script>
<style lang='less'></style>