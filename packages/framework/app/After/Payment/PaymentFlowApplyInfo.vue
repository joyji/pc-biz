<template>
  <component :is='_renderPaymentFlowApplyInfo'></component>
</template>

<script lang="jsx" setup>
import {openContractDetailPage} from '@/hooks/useAfterApiHook'
import {onUnmounted} from "vue"; // 引入

const _this = getCurrentInstance().proxy;
const props = defineProps({actionId: String, readOnly: Boolean, getRelationType: Function});
const insThis = {};

// 清理
onUnmounted(() => {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;

  insThis.voInfo.setItemTemplate('payApplyProcId', (text) => {
    return (<a onClick={() => openApplyDetail()}>{text}</a>)
  });

  insThis.voInfo.setItemTemplate('contractNo', (text) => {
    const contractId = insThis.voInfo.getValue('contractId');
    const state = insThis.voInfo.getValue('stage');
    return (<a onClick={() => openContractDetailPage(_this, contractId, state, true)}>{text}</a>)
  });

  props.getRelationType && props.getRelationType(insThis.voInfo.getValue('relationType'));
}

const openApplyDetail = () => {
  const actionId = insThis.voInfo.getValue('actionId');
  if (!actionId) {
    _this.$Message.error('支付申请编号为空！');
    return;
  }
  _this.$rest.get(`/payment/getLatestWorkflowTasksByActionId`, {actionId: actionId}, {}, "after").then(value => {
    if (value && value.code === "00000000") {
      const record = {
        taskId: value.data.taskId,
        preId: _this.$param().__id,
      }
      _this.$flexTabs.open(`${value.data.procName}`, 'Common/Workflow/TaskProcess/HistTaskPage', {record: record})
    } else {
      _this.$Message.error(value.msg || "打开流程页面失败！");
    }
  }).catch(e => {
    _this.$Message.error(e.message || "打开流程异常！");
  });
}

// ---------------------暴漏对外的接口--------------------

const savePaymentFlowApplyInfo = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}


const _renderPaymentFlowApplyInfo = () => {
  return (
      <DetailInfo
          dataFormId="payment-PaymentFlowApplyInfo"
          dataReady={dataReady}
          params={{actionId: props.actionId}}
          reading={props.readOnly}
          contextPath={"after"}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  savePaymentFlowApplyInfo
})
</script>
<style lang='less'></style>