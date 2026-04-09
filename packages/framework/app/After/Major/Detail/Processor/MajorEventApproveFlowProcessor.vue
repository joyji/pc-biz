<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';

const props = defineProps(["param", "equipId", "equipCode", "btType"])

const _this = getCurrentInstance().proxy;

onMounted(() => { })
// 保存方法
const majorInfoSave = (processor, param) => {
  const majorInfo = _this.processor.getSubRegionComponent("MajorEventDetail");
  if (majorInfo && majorInfo.saveMajorEventDetail) {
    majorInfo.saveMajorEventDetail();
    props.param.preId && _this.$flexTabs.refresh(props.param.preId);
  }
}

const ready = (processor) => {
  _this.processor = processor;
}


const abolish = (param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam;
  //判断是否为舆情批量发起的任务 如果是的话不允许作废
  if(pageParam.majorType==='riskBatch'){
    _this.$Message.warn("系统发起的重大事项，不可作废！");
  }else {
    //作废接口
    TaskResolve.abolish(param);
  }
}

const saveAndCommit = (processor, param) => {
  const pageParam = param.workflowTask.workflowProc.pageParam;
  const majorInfo = _this.processor.getSubRegionComponent("MajorEventDetail");
  // 风险探测器
  const paramsObj = {
    params: {
      objectId: pageParam?.ObjectId,
      taskDefKey: param.workflowTask.taskDefKey
    },
    code: 'MajorApproveCommit',
  };
  if (param.workflowTask.taskDefKey === 'MajorEventApproveFlow_001') {
    majorInfo.saveMajorEventDetail().then(res => {
      if (res) {
        const modal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param);
          modal.close();
        });
      }
    }).catch((err) => {
      _this.$Message.error(err.message)
    })
  } else if (param.workflowTask.taskDefKey === 'MajorEventApproveFlow_002' || param.workflowTask.taskDefKey === 'MajorEventApproveFlow_004') {
    const modal = processor.openDetector(paramsObj, () => {
      TaskResolve.commit(param);
      modal.close();
    });
  } else {
    TaskResolve.commit(param);
  }
}


const buttonClick = (btn, params) => {
  const MajorEventApproveFlowProcessor = {
    saveAndCommit, majorInfoSave,abolish
  }

  const comment = _this.processor.getComment();
  const processor = _this.processor;
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    common: processor,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      props.param.preId && _this.$refresh(props.param.preId);
    }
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
  );
}
defineExpose({
  majorInfoSave, saveAndCommit,abolish
})
</script>
<style lang='less'></style>
