<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

const state = reactive({});

const ready = (processor) => {
  _this.processor = processor;
}

const handleSave = (processor, param) => {
  const penaltyAdjustDetail = _this.processor.getSubRegionComponent("PenaltyAdjustDetail");
  if (penaltyAdjustDetail) {
    penaltyAdjustDetail.handleSave();
  }
}

const handleSaveSubmit = (processor, param) => {
  let pageParam = param.workflowTask.workflowProc.pageParam;
  const penaltyAdjustDetail = _this.processor.getSubRegionComponent('PenaltyAdjustDetail');
  if (penaltyAdjustDetail) {
    _this.$rest.get('/penaltyAdjust/checkPenaltyAdjust/' + pageParam?.applyId, {}, null, 'after').then(res => {
      if (!res.data && res.msg) {
          _this.$Message.error(res.msg)
      } else {
        penaltyAdjustDetail.handleSave(() => {
          if (param.workflowTask.taskDefKey === 'PenaltyAdjustProcess_01') {
            penaltyAdjustDetail.checkCapitalScheduleVerificationed((dataList) => {
                if (dataList && dataList.length > 0) {
                  const scheduleNames = dataList.map(item => item.scheduleName);
                  _this.$Modal.confirm({
                    title: '提示',
                    content: scheduleNames.join(',') + '尚未支付，请确认是否发起流程',
                    onOk: () => {
                      TaskResolve.commit(param);
                    }
                  });
                } else {
                  TaskResolve.commit(param);
                }
            });
          } else {
            TaskResolve.commit(param);
          }
        });
      }
    }).catch(error => {
        console.log(error);
        _this.$Message.error(error.message)
    })  
  }
}

const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const PenaltyAdjustProcessor = {
    handleSave,
    handleSaveSubmit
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
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />
}

defineExpose({
  handleSave,
  handleSaveSubmit
})
</script>
