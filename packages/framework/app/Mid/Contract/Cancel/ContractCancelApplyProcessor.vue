<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import WorkflowTaskProcessor from '../../../../appframe/Common/Workflow/WorkflowTaskProcessor';
import * as TaskResolve from '../../../../appframe/Common/Workflow/TaskProcess/TaskResolve';
import {Button} from '@amix/components'

const props = defineProps(["param"])
const _this = getCurrentInstance().proxy;


const state = reactive({});
onMounted(() => {
})

const ready = (processor) => {
  _this.processor = processor;
}
const save = (processor, param) => {
  let contractCancelInfo = _this.processor.getSubRegionComponent("ContractCancelInfo");
  return contractCancelInfo.saveAll()

}

const commit = (processor, param) => {
  let contractCancelInfo = _this.processor.getSubRegionComponent("ContractCancelInfo");
  return contractCancelInfo.commitAll()

}

const removeBlackList = () => {
  modal.close();
  _this.$flexTabs.open('黑名单管理', '');
}
const detcFilter = (detcList, taskDefKey) => {
  if (taskDefKey !== 'ContractSignFlow_01') {
    detcList = detcList.filter(item => item.itemCode !== 'LicenseStatus' && item.itemCode !== 'OfflineSignSeal');
  }
  if (taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_03') {
    detcList = detcList.filter(item => item.itemCode !== 'OnlineSignDocument');
  }
  if (taskDefKey !== 'ContractSignFlow_01' && taskDefKey !== 'ContractSignFlow_03' && taskDefKey !== 'ContractSignFlow_06') {
    detcList = detcList.filter(item => item.itemCode !== 'OfflineSignDocument');
  }
  if (taskDefKey !== 'ContractSignFlow_06') {
    detcList = detcList.filter(item => item.itemCode !== 'SealCodeDetector');
  }
  return detcList;
}
const submit = async (processor, param) => {
  try {
    await commit();
  } catch (e) {
    _this.$Message.error(e.message || '保存失败');
    return;
  }
  
  // 合同撤销提交前校验
  _this.$rest.get('/contractCancel/checkBeforeTaskOperation?contractId=' + param.contractId + '&checkScene=beforeCommit',{},undefined,"mid").then((res) => {
    TaskResolve.commit(param)
  }).catch(error => {
    _this.$Message.error(error.message);
  })
/*  const paramsObj = {
    params: {
      contractApplyId: param.workflowTask.workflowProc.pageParam.contractApplyId,
      taskDefKey: param.record.taskDefKey,
    },
    code: 'SubmitContractCancelApply',
    detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
    customEvent: [
      {
        code: '黑名单校验',
        element: <Button type="primary" onClick={removeBlackList}>黑名单移除</Button>
      }
    ]
  };
  let detectorModal = processor.openDetector(paramsObj,()=>{
    detectorModal.close()
    TaskResolve.commit(param)
  });*/
}

const abolish = async (processor, param) => {
  _this.$rest.get('/contractCancel/checkBeforeTaskOperation?contractId=' + param.contractId + '&checkScene=beforeAbolish',{},undefined,"mid").then((res) => {
    TaskResolve.abolish(param)
  }).catch(error => {
    _this.$Message.error(error.message);
  })  
}

const buttonClick = (btn, jsonData, e) => {
  const processor = _this.processor;
  const ContractCancelApplyProcessor = {
    save,
    submit,
    abolish
  }
  let comment =_this.processor.getComment();
  let param = props.param;
  param = {
    ...param,
    ...jsonData,
    comment: comment,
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
  save,
  submit,
  abolish
})
</script>
<style lang='less'>

</style>
