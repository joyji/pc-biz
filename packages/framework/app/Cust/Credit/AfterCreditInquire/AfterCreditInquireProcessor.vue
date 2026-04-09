<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';


const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;

const infoSave = (processor, param) => {
  processor.getSubRegionComponent("AfterCreditInquireInfo").save().then(() => {
    _this.$Message.success(langData.base.appframe.common.saveSuccess);
    processor.getSubRegionComponent("AfterCreditInquireInfo").refreshData()
  });
}

const saveAndCommit = (processor, param) => {
  const CreditInquierAdd = processor.getSubRegionComponent('AfterCreditInquireInfo');
  CreditInquierAdd.save().then(res => {
      invokeDetector(processor, param)
    }).catch(e => {
    })
}
const invokeDetector = (processor, param) => {
  let detectorCode = 'AfterCreditInquire';
  const paramsObj = {
    params: {
      creditInquirerApplyId: param.creditInquirerApplyId,
    },
    code: detectorCode,
  };
  let modal = processor.openDetector(paramsObj, (res) => {
    console.log(res)
    TaskResolve.commit(param);
    modal.close()
  });
}

const buttonClick = (btn, params) => {
  const processor = _this.processor;
  const AfterCreditInquireProcessor = {
    saveAndCommit, infoSave
  }
  let comment = _this.processor.getComment()
  let param = props.param;
  param = {
    ...param,
    ...params,
    comment,
    common: _this.processor,
    flexTabs: _this.$flexTabs,
    openLoading: _this.$openLoading,
    closeLoading: _this.$closeLoading,
    callBack: () => {
      _this.$flexTabs.close(param.__id);
      param.preId && _this.$refresh(props.param.preId);
    }
  };
  btn.action.includes('=>') ? eval(btn.action)() : eval(btn.action);
}

const ready = (processor) => {
  _this.processor = processor;
}
const linkClick = (link, pageParam) => {
  return {
    ...link,
    name: `${pageParam.planName}-${link.name}`
  };
}

const render = () => {
  return <WorkflowTaskProcessor ready={ready} buttonClick={buttonClick}
                                linkClick={linkClick} param={props.param}/>;
}
defineExpose({
  infoSave,
  saveAndCommit
})
</script>
<style lang='less'>

</style>
