<template>
  <component :is='_renderdetail'></component>
</template>

<script lang="jsx" setup>

import PaymentFlowApplyInfo from "./PaymentFlowApplyInfo.vue";
import PaymentFlowCurrentBatchInfo from "./PaymentFlowCurrentBatchInfo.vue";
import PaymentFlowCurrentResultInfo from "./PaymentFlowCurrentResultInfo.vue";
import PaymentContractData from './PaymentContractData.vue';
import {useAttrs, onUnmounted} from 'vue';


const _this = getCurrentInstance().proxy;
const props = defineProps(["param", "readOnly"])
const attrs = useAttrs()
const insThis = {};


const state = reactive({
  isChangedAcc: null,
  isShowResultInfo: false,
  relationType: ''
})

// 清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const isShowResultInfo = () => {
  state.isShowResultInfo = (props.param.workflowTask.taskDefKey === 'PaymentApplyFlow_03'
    || props.param.workflowTask.taskDefKey === 'PaymentApplyFlow_04'
    || props.param.workflowTask.taskDefKey === 'PaymentApplyFlow_04-1'
    || props.param.workflowTask.taskDefKey === 'PaymentApplyFlow_05'
    || props.param.workflowTask.taskDefKey === 'PaymentApplyFlow_05-1'
    || props.param.workflowTask.taskDefKey === 'PaymentApplyFlow_06');
}

/** 是否签署变更账号协议 */
const setIsChangedAcc = (value) => {
  state.isChangedAcc = value;
}
/** 若合同清单中存在除了签约状态为“待推送“/”推送失败/已撤销“外的其他状态时，此字段不可改。 */
const onChangeContract = (resultType) => {
  insThis.paymentFlowCurrentResultInfo.onChangeContract && insThis.paymentFlowCurrentResultInfo.onChangeContract(resultType);
}
/** 支付渠道变更代理方法 */
const changePayChannel = (payChannel) => {
  insThis.paymentFlowCurrentResultInfo && insThis.paymentFlowCurrentResultInfo.changePayChannel && insThis.paymentFlowCurrentResultInfo.changePayChannel(payChannel);
}
/** 更新支付渠道只读控制 */
const changePayChannelReadonly = (flag) => {
  insThis.paymentFlowCurrentBatchInfo && insThis.paymentFlowCurrentBatchInfo.changePayChannelReadonly && insThis.paymentFlowCurrentBatchInfo.changePayChannelReadonly(flag);
}
/** 更新支付渠道只读控制 */
const changeSettleModeReadonly = (flag) => {
  insThis.paymentFlowCurrentBatchInfo && insThis.paymentFlowCurrentBatchInfo.changeSettleModeReadonly && insThis.paymentFlowCurrentBatchInfo.changeSettleModeReadonly(flag);
}
/** 更新对方省市只读控制 */
const changeCounterAccountCityReadonly = (flag) => {
  insThis.paymentFlowCurrentBatchInfo && insThis.paymentFlowCurrentBatchInfo.changeCounterAccountCityReadonly && insThis.paymentFlowCurrentBatchInfo.changeCounterAccountCityReadonly(flag);
}
/** 获取款项名称 */
const getRelationType = (relationType) => {
  state.relationType = relationType;
}

//-------------------对外接口---------------------------

/** 带必输校验的保存 */
const saveAll = () => {
  return new Promise((resolve, reject) => {
    insThis.paymentFlowCurrentBatchInfo.saveData().then(()=>{
      if (state.isShowResultInfo) {
        insThis.paymentFlowCurrentResultInfo.savePaymentFlowCurrentResultInfo().then(res=>{
          resolve();
        }).catch(e=>{
          reject(e);
        })
      }
      else {
        resolve();
      }
    })
  })
}

/** 不带必输校验的保存 */
const saveAllWithoutValidate = () => {
  return new Promise((resolve, reject) => {
    insThis.paymentFlowCurrentBatchInfo.saveWithoutValidate().then(()=>{
      if (state.isShowResultInfo) {
        insThis.paymentFlowCurrentResultInfo.savePaymentFlowCurrentResultInfoWithOutValidate().then(res=>{
          resolve();
        }).catch(e=>{
          reject(e);
        })
      }
      else {
        resolve();
      }
    })
  })
}

/** 获取支付渠道 */
const getPayChannel = () => {
  return insThis.paymentFlowCurrentBatchInfo.getPayChannel();
}
/** 获取结算方式 */
const getSettleMode = () => {
  return insThis.paymentFlowCurrentBatchInfo.getSettleMode();
}
/** 获取确认支付结果 */
const getAckPaymentResult = () => {
  return insThis.paymentFlowCurrentResultInfo.getAckPaymentResult();
}

const _renderdetail = () => {
  return <div>
    <Fieldset legend="申请信息">
      <PaymentFlowApplyInfo
        applyId={props.param.applyId}
        actionId={props.param.actionId}
        getRelationType={getRelationType}
        readOnly={true}
      />
    </Fieldset>
    <Fieldset legend="本批次付款信息">
      <PaymentFlowCurrentBatchInfo
        ref={instance => insThis.paymentFlowCurrentBatchInfo = instance}
        applyId={props.param.applyId}
        actionId={props.param.actionId}
        taskDefKey={props.param.workflowTask.taskDefKey}
        changePayChannel={changePayChannel}
        isShowResultInfo={isShowResultInfo}
        readOnly={props.readOnly}
      />
    </Fieldset>
    {state.isShowResultInfo &&
      <Fieldset legend="本批次付款情况">
        <PaymentFlowCurrentResultInfo
          ref={instance => insThis.paymentFlowCurrentResultInfo = instance}
          applyId={props.param.applyId}
          actionId={props.param.actionId}
          taskDefKey={props.param.workflowTask.taskDefKey}
          setIsChangedAcc={setIsChangedAcc}
          changePayChannelReadonly={changePayChannelReadonly}
          changeSettleModeReadonly={changeSettleModeReadonly}
          changeCounterAccountCityReadonly={changeCounterAccountCityReadonly}
          readOnly={props.readOnly}
        />
      </Fieldset>
    }
    {
      (state.relationType && state.isChangedAcc === 'Y') ?
        <Fieldset legend="生成合同">
          <PaymentContractData
            applyId={props.param.applyId}
            actionId={props.param.actionId}
            readOnly={props.readOnly}
            taskDefKey={props.param.workflowTask.taskDefKey}
            relationType={state.relationType}
            onChangeContract={onChangeContract}
            saveAll={saveAll}
          />
        </Fieldset>
        : <div />
    }
  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  saveAll,
  saveAllWithoutValidate,
  getPayChannel,
  getSettleMode,
  getAckPaymentResult
})
</script>
<style lang='less'></style>
