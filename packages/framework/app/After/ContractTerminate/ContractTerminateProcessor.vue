<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../appframe/Common/Workflow/TaskProcess/TaskResolve";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

_this.resourceUrl = `/workflow/resource/taskResource/${props.param.record.taskId}`;

_this.summaryUrl = `/workflow/query/workflowTask/${props.param.record.taskId}`;

_this.feedbackStatusUrl = `/workflow/process/feedbackStatus/?taskId=${props.param.record.taskId}`;

const state = reactive({});

const ready = (processor) => {
  _this.processor = processor;
}

const handleSave = (processor, param) => {
  const contractTerminateBaseInfo = _this.processor.getSubRegionComponent('ContractTerminateBaseInfo');
  if (contractTerminateBaseInfo) contractTerminateBaseInfo.handleSaveWithoutValidate();
}

const handleSaveSubmit = (processor, param) => {
  const contractTerminateBaseInfo = _this.processor.getSubRegionComponent('ContractTerminateBaseInfo');
  if (contractTerminateBaseInfo) {
    contractTerminateBaseInfo.handleSave().then(() => {
      const taskDefKey = contractTerminateBaseInfo.props.param.workflowTask.taskDefKey;
      if (taskDefKey === 'ContractTerminate01'){
        _this.$rest.post('/terminate/validateInvoiceTask',contractTerminateBaseInfo.getParams()).then(r => {
          const hasRisk = ['ContractTerminate01', 'ContractTerminate02-1', 'ContractTerminate04', 'ContractTerminate06', 'ContractTerminate07', 'ContractTerminate08'];
          const offlinesign = ['ContractTerminate07', 'ContractTerminate08'];
          if (hasRisk.includes(taskDefKey)) {
            let code = 'TerminateInclusiveDectector';
            if (taskDefKey === 'ContractTerminate06') {
              code = 'TerminateSignDectector';
            } else if (offlinesign.includes(taskDefKey)) {
              code = 'TerminateOfflineDectector';
            }
            const paramsObj = {
              code,
              params: contractTerminateBaseInfo.getParams()
            };
            const modal = processor.openDetector(paramsObj, () => {
              TaskResolve.commit(param);
              modal.close()
            });
          } else {
            TaskResolve.commit(param);
            modal.close();
          }
        }).catch(e => {
          _this.$Message.error(e.message)
        })
      }else {
        const hasRisk = ['ContractTerminate01', 'ContractTerminate02-1', 'ContractTerminate04', 'ContractTerminate06', 'ContractTerminate07', 'ContractTerminate08'];
        const offlinesign = ['ContractTerminate07', 'ContractTerminate08'];
        if (hasRisk.includes(taskDefKey)) {
          let code = 'TerminateInclusiveDectector';
          if (taskDefKey === 'ContractTerminate06') {
            code = 'TerminateSignDectector';
          } else if (offlinesign.includes(taskDefKey)) {
            code = 'TerminateOfflineDectector';
          }
          const paramsObj = {
            code,
            params: contractTerminateBaseInfo.getParams()
          };
          const modal = processor.openDetector(paramsObj, () => {
            TaskResolve.commit(param);
            modal.close()
          });
        } else {
          TaskResolve.commit(param);
          modal.close();
        }
      }
    });
  }
}

const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const ContractTerminateProcessor = {
    handleSave,
    handleSaveSubmit
  };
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
      resourceUrl={_this.resourceUrl}
      summaryUrl={_this.summaryUrl}
      feedbackStatusUrl={_this.feedbackStatusUrl}
    />
  )
}

defineExpose({
  handleSave,
  handleSaveSubmit
})
</script>
