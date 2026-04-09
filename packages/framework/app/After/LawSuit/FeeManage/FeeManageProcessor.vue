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
  console.log("诉讼费用管理Processor·······")
  console.log(props.param)

})
const ready = (processor) => {
  _this.processor = processor;
}
const handleSave = (processor, param) => {
  console.log("保存")
  const detailComponent = _this.processor.getSubRegionComponent("Detail");
  detailComponent.saveDetailData([]);
}

const detcFilter = (detcList, taskDefKey) => {
  return detcList;
}

/**
 *
 * @param processor
 * @param param
 */
const handleSubmit = (processor, param) => {
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const baseInfo = Detail.getBaseInfo();
  const listData = Detail.getListData();

  // 保存成功，准备提交
  if (baseInfo.reason == null || baseInfo.reason === undefined || baseInfo.reason.length === 0) {
    _this.$Message.error("信息录入不完整或录入有误，请检查。");
    return;
  }
  if (baseInfo.beforePay == null || baseInfo.beforePay === undefined || baseInfo.beforePay.length === 0) {
    _this.$Message.error("信息录入不完整或录入有误，请检查。");
    return;
  }
  if (baseInfo.payPass == null || baseInfo.payPass === undefined || baseInfo.payPass.length === 0) {
    _this.$Message.error("信息录入不完整或录入有误，请检查。");
    return;
  }
  if (baseInfo.bankAccountAlias == null || baseInfo.bankAccountAlias === undefined || baseInfo.bankAccountAlias.length === 0) {
    _this.$Message.error("信息录入不完整或录入有误，请检查。");
    return;
  }

  listData.then((data) => {
    var dataList = data.dataList;

    if (dataList.length === 0) {
      _this.$Message.error("无待支付费用信息，请核验。");
      return;
    }


    _this.$rest.post('/lawsuitfeemanage/save', {
      "data": {
        "lawsuitFeeApply": baseInfo,
        "fees": dataList,
        "procId": props.param.record.procId
      }
    }, null, 'after').then(() => {
      const paramsObj = {
        params: {
          feeApplyId:baseInfo.feeApplyId,
          payId:baseInfo.payId,
          bankAccountAlias:baseInfo.mineAccount
        },
        code: 'LawsuitFeeApply',
        detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
        customEvent: []
      };
      const detectorModal = processor.openDetector(paramsObj, () => {
        TaskResolve.commit(param)
        detectorModal.close()
      });
    }).catch(e => {
      _this.$Message.error(e.message);
    });
  })

}

const handleTwoSubmit = (processor, param) => {
  const Detail = _this.processor.getSubRegionComponent("Detail");
  const baseInfo = Detail.getBaseInfo();
  const paramsObj = {
    params: {
      feeApplyId:baseInfo.feeApplyId,
      payId:baseInfo.payId,
    },
    code: 'LawsuitFeeApprove',
    detcFilter: (detcList) => detcFilter(detcList, param.record.taskDefKey),
    customEvent: []
  };
  const detectorModal = processor.openDetector(paramsObj, () => {
    TaskResolve.commit(param)
    detectorModal.close()
  });
}


const buttonClick = (btn,jsonData) => {
  const processor = _this.processor;
  const LawsuitFeeManageProcessor = {
    handleSave,
    handleSubmit,
    handleTwoSubmit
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
  return <WorkflowTaskProcessor buttonClick={buttonClick} ready={ready} param={props.param}/>;
}
defineExpose({
  handleSave,
  handleSubmit,
  handleTwoSubmit
})
</script>
