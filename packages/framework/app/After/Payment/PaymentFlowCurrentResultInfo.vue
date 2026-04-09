<template>
  <component :is='_renderPaymentFlowCurrentResultInfo'></component>
</template>

<script lang="jsx" setup>
import { Button, DetailInfo, rest, Icon } from "@amix/components"


let _this = getCurrentInstance().proxy;
const props = defineProps(["paymentId", "taskDefKey", "applyId", "readOnly", "setIsChangedAcc", "changePayChannelReadonly", "changeSettleModeReadonly", "changeCounterAccountCityReadonly"])

const state = reactive({
  paymentFailReason: null,//0：接口调用失败、1：超时、2：支付结果失败
  payChannel: null,//BankAndEnt：银企直连、ManualPayment：人工支付
  payChannel03: null, //BankAndEnt：银企直连、ManualPayment：人工支付
  returnBack04: null,
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo;

  //确认支付结果监听
  _this.voInfo.setItemOnChange('ackPaymentResult', (value) => changeAckPaymentResult(value));
  //是否签署变更账号协议监听
  _this.voInfo.setItemOnChange('isChangedAcc', (value) => onChangeIsChangedAcc(value));
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  //是否04节点退回
  const returnBack04 = _this.voInfo.getValue('returnBack04');
  state.returnBack04 = returnBack04;
  //出纳节点支付渠道
  const payChannel03 = _this.voInfo.getValue('payChannel03');
  state.payChannel03 = payChannel03;
  //支付渠道
  const payChannel = _this.voInfo.getValue('payChannel');
  state.payChannel = payChannel;
  //支付失败原因
  const paymentFailReason = _this.voInfo.getValue('paymentFailReason');
  state.paymentFailReason = paymentFailReason;

  //首次数据加载进行确认支付结果监听
  onChangePayChannel(payChannel);

  //首次数据加载进行确认支付结果监听
  const ackPaymentResult = _this.voInfo.getValue('ackPaymentResult');
  changeAckPaymentResult(ackPaymentResult);
  //前序申请流程问题处理的复核岗：③	若【确认支付结果=实际已支付】时不可编辑，否则可编辑且必输
  if (ackPaymentResult === '1' && props.taskDefKey === 'PaymentApplyFlow_05') {
    props.changePayChannelReadonly && props.changePayChannelReadonly(true);
    props.changeSettleModeReadonly && props.changeSettleModeReadonly(true);
    props.changeCounterAccountCityReadonly && props.changeCounterAccountCityReadonly(true);
  }

  if (props.taskDefKey === 'PaymentApplyFlow_04') {
    //首次数据加载进行是否签署变更账号协议监听
    _this.voInfo.setItemVisible('isChangedAcc', true);
    // _this.voInfo.setValueReadonly('isChangedAcc', true);//设置只读，防止页面加载缓慢造成页面延迟
    const isChangedAcc = _this.voInfo.getValue('isChangedAcc');
    if (isChangedAcc) {
      onChangeIsChangedAcc(isChangedAcc);
    } else {
      //如果“是否签署变更账号协议”为空，则先赋值Y，加载合同列表，防止上一轮次已经签署过账号变更说明函
      onChangeIsChangedAcc('Y');
    }
  } else if (props.taskDefKey === 'PaymentApplyFlow_04-1' || props.taskDefKey === 'PaymentApplyFlow_05' || props.taskDefKey === 'PaymentApplyFlow_05-1' || props.taskDefKey === 'PaymentApplyFlow_06') {
    onChangeIsChangedAcc('Y');
    _this.voInfo.setItemVisible('isChangedAcc', true);
    _this.voInfo.setValueReadonly('isChangedAcc', true);
  } else {
    onChangeIsChangedAcc('N');
    _this.voInfo.setItemVisible('isChangedAcc', false);
  }

}

/** 支付渠道变更事件监听 */
const onChangePayChannel = (payChannel) => {
  // 支付与结算经办
  if (props.taskDefKey === 'PaymentApplyFlow_03') {
    //【自动支付接口调用失败场景】下，支付通道=银企直连，则该字段无选中项且不可编辑。
    // if (state.returnBack04 === 'Y') {
    //   _this.voInfo.setValue('ackPaymentResult', '0');
    //   _this.voInfo.setValueReadonly('ackPaymentResult', true);
    //   _this.voInfo.setItemRequired('ackPaymentResult', false);
    //
    //   _this.voInfo.setValueReadonly('unPayReason', true);
    // } else if (payChannel === 'BankAndEnt' && state.paymentFailReason === '0') {
    //   _this.voInfo.setValue('ackPaymentResult', null);
    //   _this.voInfo.setValueReadonly('ackPaymentResult', true);
    //   _this.voInfo.setItemRequired('ackPaymentResult', false);
    // } else {
      //实际支付结果
      if (!props.readOnly) {
        _this.voInfo.setValueReadonly('ackPaymentResult', false);
        _this.voInfo.setItemRequired('ackPaymentResult', true);
      } else {
        _this.voInfo.setValueReadonly('ackPaymentResult', true);
        _this.voInfo.setItemRequired('ackPaymentResult', false);
      }

      //03节点，人工支付，实际未支付，才能显示人工未支付原因
      const ackPaymentResult = _this.voInfo.getValue('ackPaymentResult');
      if (ackPaymentResult === '0' && payChannel === 'ManualPayment') {
        _this.voInfo.setItemVisible('unPayReason', true);

        //人工未支付原因
        if (!props.readOnly) {
          _this.voInfo.setValueReadonly('unPayReason', false);
        } else {
          _this.voInfo.setValueReadonly('unPayReason', true);
        }
      } else {
        _this.voInfo.setItemVisible('unPayReason', false);
        _this.voInfo.setValueReadonly('unPayReason', true);
      }
    // }
  } else if (props.taskDefKey === 'PaymentApplyFlow_04') {// 前序申请流程问题处理的初岗
    // 出纳节点为人工支付，则该字段无选中项且不可编辑。
    if (state.payChannel03 === 'ManualPayment') {
      _this.voInfo.setValueReadonly('ackPaymentResult', true);
      _this.voInfo.setItemRequired('ackPaymentResult', false);
      //03节点，人工支付，实际未支付，才能显示人工未支付原因。自动只读带出【支付与结算经办】所填内容。
      const ackPaymentResult = _this.voInfo.getValue('ackPaymentResult');
      _this.voInfo.setValueReadonly('unPayReason', true);
      if (ackPaymentResult === '0') {
        _this.voInfo.setItemVisible('unPayReason', true);
      } else {
        _this.voInfo.setItemVisible('unPayReason', false);
      }
      _this.voInfo.setValueReadonly('unPayReason', true);
    } else {//银企直连支付
      if (payChannel === 'BankAndEnt') {//若【支付通道=银企直连】，则该字段无限制。
        if (!props.readOnly) {
          _this.voInfo.setValueReadonly('ackPaymentResult', false);
          _this.voInfo.setItemRequired('ackPaymentResult', true);
        } else {
          _this.voInfo.setValueReadonly('ackPaymentResult', true);
          _this.voInfo.setItemRequired('ackPaymentResult', false);
        }
      } else {//若【支付通道】为“人工支付”，则该字段自动选为“实际未支付”不可更改。
        _this.voInfo.setValueReadonly('ackPaymentResult', true);
        _this.voInfo.setItemRequired('ackPaymentResult', false);
        _this.voInfo.setValue('ackPaymentResult', '0');
      }
    }
  } else {
    _this.voInfo.setValueReadonly('ackPaymentResult', true);
    _this.voInfo.setItemRequired('ackPaymentResult', false);

    //03节点，人工支付，实际未支付，才能显示人工未支付原因
    const ackPaymentResult = _this.voInfo.getValue('ackPaymentResult');
    if (ackPaymentResult === '0' && state.payChannel03 === 'ManualPayment') {
      _this.voInfo.setItemVisible('unPayReason', true);
    } else {
      _this.voInfo.setItemVisible('unPayReason', false);
    }
    _this.voInfo.setValueReadonly('unPayReason', true);
  }
}

/** 确认支付结果变更事件监听 */
const changeAckPaymentResult = (ackPaymentResult) => {
  if (ackPaymentResult === '1') {//实际已支付
    //未支付原因
    _this.voInfo.setItemVisible('unPayReason', false);
    _this.voInfo.setValue('unPayReason', null);

    //实际支付日期
    _this.voInfo.setItemVisible('actualPayDate', true);
    if (!props.readOnly && (props.taskDefKey === 'PaymentApplyFlow_03' || props.taskDefKey === 'PaymentApplyFlow_04')) {
      _this.voInfo.setValueReadonly('actualPayDate', false);
      _this.voInfo.setItemRequired('actualPayDate', true);
    } else {
      _this.voInfo.setValueReadonly('actualPayDate', true);
      _this.voInfo.setItemRequired('actualPayDate', false);
    }
  } else if (ackPaymentResult === '0') {//实际未支付
    //实际支付日期
    _this.voInfo.setItemRequired('actualPayDate', false);
    _this.voInfo.setItemVisible('actualPayDate', false);
    _this.voInfo.setValue('actualPayDate', null);

    //未支付原因
    if ((props.taskDefKey === 'PaymentApplyFlow_03' && state.payChannel === 'ManualPayment')
      || (props.taskDefKey !== 'PaymentApplyFlow_03' && state.payChannel03 === 'ManualPayment')) {
      _this.voInfo.setItemVisible('unPayReason', true);

      if (!props.readOnly && props.taskDefKey === 'PaymentApplyFlow_03' && state.returnBack04 !== 'Y') {
        _this.voInfo.setValueReadonly('unPayReason', false);
      } else {
        _this.voInfo.setValueReadonly('unPayReason', true);
      }
    } else {
      _this.voInfo.setItemVisible('unPayReason', false);
    }
  } else {
    //实际支付日期
    _this.voInfo.setItemVisible('actualPayDate', false);
    _this.voInfo.setValue('actualPayDate', null);

    //未支付原因
    _this.voInfo.setItemVisible('unPayReason', false);
    _this.voInfo.setValue('unPayReason', null);
  }
}

/** 是否签署变更账号协议事件监听 */
const onChangeIsChangedAcc = (value) => {
  if (value === 'Y') {
    props.setIsChangedAcc && props.setIsChangedAcc('Y');
  } else {
    props.setIsChangedAcc && props.setIsChangedAcc('N');
  }
}

//-------------------对外接口---------------------------

/** 
 * 是否签署变更账号协议 事件监听
 * 1、账号变更说明函合同列表无数据；2、账号变更说明函合同列表有数据，但都是未签约；3、账号变更说明函合同列表有数据，但存在签约中或者已签约；
 */
const onChangeContract = (resultType, isInit = false) => {
  if (props.taskDefKey === 'PaymentApplyFlow_04'
    || props.taskDefKey === 'PaymentApplyFlow_04-1'
    || props.taskDefKey === 'PaymentApplyFlow_05'
    || props.taskDefKey === 'PaymentApplyFlow_05-1'
    || props.taskDefKey === 'PaymentApplyFlow_06') {
    _this.voInfo.setItemVisible('isChangedAcc', true);

    const isChangedAcc = _this.voInfo.getValue('isChangedAcc');
    if (!props.readOnly && props.taskDefKey === 'PaymentApplyFlow_04') {
      if (resultType === '1') {
        if (isChangedAcc) {
          onChangeIsChangedAcc(isChangedAcc);
        } else {
          onChangeIsChangedAcc('N');
        }
        _this.voInfo.setValueReadonly('isChangedAcc', false);
        _this.voInfo.setItemRequired('isChangedAcc', true);
      } else if (resultType === '2') {
        _this.voInfo.setValueReadonly('isChangedAcc', false);
        _this.voInfo.setItemRequired('isChangedAcc', true);

        _this.voInfo.setValue('isChangedAcc', 'Y');
      } else {
        _this.voInfo.setValueReadonly('isChangedAcc', true);
        _this.voInfo.setItemRequired('isChangedAcc', false);

        _this.voInfo.setValue('isChangedAcc', 'Y');
      }
    } else {
      _this.voInfo.setValueReadonly('isChangedAcc', true);
      _this.voInfo.setItemRequired('isChangedAcc', false);

      if (isChangedAcc) {
        onChangeIsChangedAcc(isChangedAcc);
      } else {
        onChangeIsChangedAcc('N');
      }
    }
  } else {
    _this.voInfo.setItemVisible('isChangedAcc', false);
    onChangeIsChangedAcc('N');
  }
}
/** 暂存 */
const savePaymentFlowCurrentResultInfoWithOutValidate = () => {
  return _this.voInfo.saveWithoutValidate();
}
/** 保存 */
const savePaymentFlowCurrentResultInfo = () => {
  return _this.voInfo.saveData();
}
/** 提供对外接口，调整支付渠道 */
const changePayChannel = (payChannel) => {
  state.payChannel = payChannel;
  onChangePayChannel(payChannel);
}
/** 获取确认支付结果 */
const getAckPaymentResult = () => {
  return _this.voInfo.getValue('ackPaymentResult');
}

const _renderPaymentFlowCurrentResultInfo = () => {
  let message = '';
  if (props.taskDefKey === 'PaymentApplyFlow_03') {
    if (state.payChannel === 'ManualPayment') {
      message = '请线下完成支付后录入结果';
    } else if (state.paymentFailReason === '0') {//接口调用失败
      message = '请转人工支付后进行线下支付并录入结果';
    } else if (state.paymentFailReason === '1') {//超时
      message = '请核实支付结果并录入';
    }
  } else if (props.taskDefKey === 'PaymentApplyFlow_04') {
    if (state.payChannel03 === 'ManualPayment') {//无法调整结果，无需提示
      message = '';
    } else {
      if (state.payChannel === 'BankAndEnt') {
        if (state.paymentFailReason === '0') {//接口调用失败
          message = '请核实支付结果并录入';
        } else if (state.paymentFailReason === '1') {//超时
          message = '请核实支付结果并录入';
        } else if (state.paymentFailReason === '2') {//支付结果失败
          message = '请核实支付结果并录入';
        }
      } else {
        message = '';
      }
    }
  } else if (props.taskDefKey === 'PaymentApplyFlow_06') {
    message = '请确认支付结果';
  }

  return (
    <div class='pnlPaymentFlowCurrent'>
      <div style={{ marginTop: '10px' }}>
        {message &&
          <span class='infoMsg'> <Icon type='Icon-Message-Info-2-Medium2' style={{ fontSize: "16px", color: '#0F56D5' }}></Icon><span class='desc'>{message}</span> </span>}
      </div>
      <div>
        <DetailInfo
          dataFormId="payment-AckPaymentResult"
          dataReady={dataReady}
          formReady={formReady}
          saveMessageEnable={false}
          params={{ applyId: props.applyId }}
          contextPath={"after"}
        />
      </div>
    </div>
  )
}
defineExpose({
  // 暴露方法供父组件调用
  savePaymentFlowCurrentResultInfo,
  savePaymentFlowCurrentResultInfoWithOutValidate,
  changePayChannel,
  onChangeContract,
  getAckPaymentResult
})
</script>
<style lang='less'>
.pnlPaymentFlowCurrent {
  .infoMsg {
    background: #BAE0FF;
    padding: 9px 12px;
    color: rgba(0, 0, 0, 0.88);
    font-size: 13px;
    display: flex;
    border-radius: 8px;
    align-items: center;

    .desc {
      padding-left: 8px;
    }
  }
}
</style>
