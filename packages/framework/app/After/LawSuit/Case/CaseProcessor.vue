<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from "../../../../appframe/Common/Workflow/TaskProcess/TaskResolve";
import { nextTick } from "vue";

const props = defineProps(['param']);

const _this = getCurrentInstance().proxy;

onMounted(() => {
  console.log("诉讼案例Processor·······")
  console.log(props.param)

})
const ready = (processor) => {
  _this.processor = processor;
}
const handleSave = (processor, param) => {
  console.log("保存")
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const data = Detail.getData();
  const ContractList = Detail.getVoContractList();

  Detail.caseBaseInfoValidate((error) => {
    if (!error) {
      _this.$rest.post('/lawsuitcase/save', {
        ...data,
        ContractList
      }, null, 'after').then(() => {
        _this.$Message.success("操作成功");
      }).catch(e => {
        _this.$Notify.error(e.message);
      });
    } else {
      _this.$Message.warn("请完善信息")
    }
  })

}

const detcFilter = (detcList, taskDefKey) => {

  return detcList;
}
const handleSubmit = (processor, param) => {
  console.log("提交")

  const Detail = _this.processor.getSubRegionComponent("Detail");
  const data = Detail.getData();
  const ContractList = Detail.getVoContractList();
  const caseId = Detail.getCaseId()
  Detail.caseBaseInfoValidate((error) => {
    if (!error) {
      _this.$rest.post('/lawsuitcase/save', {
        ...data,
        ContractList
      }, null, 'after').then(() => {
        const paramsObj = {
          params: {
            caseId
          },
          code: 'LawsuitCase',
          detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
          customEvent: []
        };
        const detectorModal = processor.openDetector(paramsObj, () => {
          TaskResolve.commit(param)
          detectorModal.close()
        });
      }).catch(e => {
        _this.$Notify.error(e.message);
      });
    } else {
      _this.$Message.warn("请完善信息")
    }
  })

}
const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const LawsuitCaseProcessor = {
    handleSave,
    handleSubmit
  }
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
      _this.$flexTabs.close(props.param.__id)
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}
const render = () => {
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param} />;
}
defineExpose({
  handleSave,
  handleSubmit
})
</script>
