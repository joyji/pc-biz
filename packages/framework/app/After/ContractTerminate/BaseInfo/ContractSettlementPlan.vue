<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { DatePicker, Tooltip } from '@amix/components';
import dayjs from 'dayjs';

const _this = getCurrentInstance().proxy;

const props = defineProps(['data', 'param', 'businessId', 'newContractApplyId', 'readOnly', 'changeAgreementRef', 'isHistTaskPage']);

const state = reactive({
  isShowCancel: false,
  isRefresh: false,
  maxSilverBillAmount: '',
  minUnduePrincipal: '',
  maxUnduePrincipal: ''
});

const itemColuSpanArray = [
  'feetype9', 'feetype1', 'feetype3', 'feetype4',
  'feetype8', 'feetype21', 'feetype24', 'feetype25',
  'feetype26', 'overduePrincipal', 'overdueInterest', 'overduePenaltyInterest',
  'unduePrincipal', 'agreedInterest', 'claim', 'terminateFee'
];

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  const styleObj = { fontSize: '18px', color: 'blue', verticalAlign: 'middle', cursor: 'default', marginLeft: '4px' };
  _this.voInfo.setItemLabelSuffix('terminateDate', <Tooltip title={'约定终止日需：大于回笼状态最大期次的还款日期，小于最后一期的还款日期'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('adviceoverdueInterest', <Tooltip title={'到期未付租金中的利息部分'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('undueInterest', <Tooltip title={'约定终止日期之后的利息之和（按天算）'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('adviceagreedInterest', <Tooltip title={<div>1、已还期数&gt;=总期数1/3的，商定利息=当期利息（前次租金日至终止日按日计算）
    <br/>2、已还期数&lt;总期数1/3的，商定利息=当期利息（前次租金日至终止日按日计算）+终止日后未到期利息*20%</div>} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('adviceclaim', <Tooltip title={'合同债权合计(建议)= A1+B1+C1+D1+E1+F1+G1+H1+I1+L1+M1+N1+01+P1'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('adviceterminateFee', <Tooltip title={'提前结束款(建议)=A1+B1+C1+G1+H1+I1 +L1+M1+N1+O1+P1'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('claim', <Tooltip title={'合同债权合计= A2+B2+C2+D2+E2+F2+G2+H2+I2+L2+M2+N2+02+P2'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('terminateFee', <Tooltip title={'提前结束款=A2+B2+C2+G2+H2+I2+L2+M2+N2+O2+P2'} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('adviceterminateFeeExceptMargin', <Tooltip title={<div>期末抵扣时，提前结束款(保证金抵扣后)(建议)= A1+B1+C1+G1+H1+I1 +L1+M1+N1+O1+P1-J1<br/>期末返还时，提前结束款(保证金抵扣后)(建议)= A1+B1+C1+G1+H1+I1 +L1+M1+N1+O1+P1-0</div>} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('terminateFeeExceptMargin', <Tooltip title={<div>期末抵扣时，提前结束款(保证金抵扣后)= A2+B2+C2+G2+H2+I2+L2+M2+N2+O2+P2-J2<br/>期末返还时，提前结束款(保证金抵扣后)= A2+B2+C2+G2+H2+I2+L2+M2+N2+O2+P2-0</div>} placement={'right'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)    
  // 约定终止日 terminateDate
  _this.voInfo.setItemTemplate('terminateDate', () => {
    return (
      <DatePicker
        style={{ width: '100%' }}
        disabledDate={disabledDate}
        onChange={onChange}
      />
    )
  }, false);

  // J1:承租人保证金 advicefeetype2 为0 ，承租人保证金是否抵扣 feetype2DeductionType disabled
  _this.voInfo.setValueReadonly('feetype2DeductionType', _this.voInfo.getValue('planfeetype2') === 0);
  // K1:第三方保证金 advicefeetype20 为0 ，第三方保证金是否抵扣 feetype20DeductionType disabled
  _this.voInfo.setValueReadonly('feetype20DeductionType', _this.voInfo.getValue('planfeetype20') === 0);
  // A2:未回收租前息： feetype9
  _this.voInfo.setItemOnChange('feetype9', changeV);
  // B2: 未回收手续费： feetype1
  _this.voInfo.setItemOnChange('feetype1', changeV);
  // C2: 未回收承租人咨询服务费： feetype3
  _this.voInfo.setItemOnChange('feetype3', changeV);
  // D2：未回收第三方咨询服务费： feetype24
  _this.voInfo.setItemOnChange('feetype24', changeV);
  // E2：未回收销售服务费： feetype26
  _this.voInfo.setItemOnChange('feetype26', changeV);
  // F2:未回收供应商贴息： feetype25
  _this.voInfo.setItemOnChange('feetype25', changeV);
  // G2: 未回收留购价款： feetype4
  _this.voInfo.setItemOnChange('feetype4', changeV);
  // H2: 未回收保险费收入： feetype21
  _this.voInfo.setItemOnChange('feetype21', changeV);
  // I2: 未回收其他收入： feetype8
  _this.voInfo.setItemOnChange('feetype8', changeV);
  // J2: 已回收承租人保证金金额： feetype2
  _this.voInfo.setItemOnChange('feetype2', changeV);
  // K2: 已回收第三方保证金金额： feetype20
  _this.voInfo.setItemOnChange('feetype20', changeV);
  // L2:已到期未回收本金： overduePrincipal
  _this.voInfo.setItemOnChange('overduePrincipal', changeV);
  // M2: 已到期未回收利息： overdueInterest
  _this.voInfo.setItemOnChange('overdueInterest', changeV);
  // N2: 未回收逾期罚息： overduePenaltyInterest
  _this.voInfo.setItemOnChange('overduePenaltyInterest', changeV);
  // O2:未到期本金： unduePrincipal
  _this.voInfo.setItemOnChange('unduePrincipal', changeV);
  // P2:商定利息： agreedInterest
  _this.voInfo.setItemOnChange('agreedInterest', () => {
    setSettlementPlanV('agreedInterest');
  });
  // 收到银票金额silverBillAmount 收到银票金额 ”必须小于等于“实际租金”。若保证金为期末抵扣，期末抵扣租金期次的“收到银票金额”必须小于等于保证金抵扣后剩余租金
  _this.voInfo.addValidate('silverBillAmountValid', (value, object) => {
    return new Promise((resolve, reject) => {
      if (!state.maxSilverBillAmount || value <= state.maxSilverBillAmount) {
        resolve({ passed: true })
      } else {
        resolve({
          passed: false,
          message: '输入值必须小于等于剩余租金:' + state.maxSilverBillAmount
        })
      }
    })
  });

  // 未到期本金unduePrincipal 必须大于等于实际已支付的设备款-首付款
  _this.voInfo.addValidate('unduePrincipalValid', (value, object) => {
    const unduePrincipalIsChanged = _this.voInfo.getValue('unduePrincipal') != _this.voInfo.getValue('adviceunduePrincipal');
    let passed = true;
    let msg = '';
    //这个最小值在首付款没收的时候可能会大于最大值，所以要先检查下是否真的手动调整了未到期本金
    if ( (unduePrincipalIsChanged && state.minUnduePrincipal && value < state.minUnduePrincipal) || (state.maxUnduePrincipal && value > state.maxUnduePrincipal)) {
        passed = false;
        msg = '修改本金后需满足：【实付设备款-实收首付款】≤【实收本金+未到期本金+已到期未回收本金】≤【原计划设备款-计划首付款】';
    }
    return new Promise((resolve, reject) => {
      if (passed) {
        resolve({ passed: true })
      } else {
        resolve({
          passed: false,
          message: msg
        })
      }
    })
  });

  // 承租人保证金是否抵扣： feetype2DeductionType
  _this.voInfo.setItemOnChange('feetype2DeductionType', onDepositTypeChnage);
  // 第三方保证金是否抵扣： feetype20DeductionType
  _this.voInfo.setItemOnChange('feetype20DeductionType', onDepositTypeChnage);
  // 约定终止日 terminateDate
  //_this.voInfo.setItemClass('terminateDate', 'two-one-class');
  // 未到期利息 undueInterest
  _this.voInfo.setItemClass('undueInterest', 'two-one-class');
  // 设置标签宽度
  _this.voInfo.setLabelWidth('200px');
  // 校验
  _this.voInfo.addValidate('amtPositive', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || parseFloat(value) >= 0) {
        resolve({ passed: true })
      } else {
        resolve({
          passed: false,
          message: '必须为正数'
        })

      }
    })
  });
}

const dataReady = () => {
  // 现终止日期 terminateDate 有值时 显示撤销测算按钮
  const resultInfoVoinfo = props.param.resultInfoRef.value?._this?.voInfo;
  const terminateDateV= resultInfoVoinfo?.getValue("terminateDate");
  setIsShowCancel(!!terminateDateV);
  // 设置终止方案 变更项的值 待办进入的、没有进行测算的 才进行重算
  !props.isHistTaskPage && !!resultInfoVoinfo && !terminateDateV && setSettlementPlanV();
  // 变更协议中getContractList函数
  props.changeAgreementRef.value && props?.changeAgreementRef?.value?.getContractList();
  nextTick(() => {
    $('.two-one-class').parents('.ro-item-container').css('width', '49.7%');
  });
}

const computeValue = () => {
  setClaimV(); // 合同债权合计 计算
  setAdviceclaimV(); // 合同债权合计（建议） 计算
  setTerminateFeeV(); // 提前结束款 计算
  setAdviceTerminateFeeV(); //提前结束款（建议） 计算
  settlementPlanReady();
}

const settlementPlanReady = () => {
  // A1:租前息 advicefeetype9   A2:未回收租前息： feetype9 
  _this.voInfo && setItemStatus('planfeetype9', 'feetype9', 'A2:未回收租前息');
  // B1:手续费 advicefeetype1 B2: 未回收手续费 feetype1
  _this.voInfo && setItemStatus('planfeetype1', 'feetype1', 'B2:未回收手续费');
  // C1:承租人咨询服务费 advicefeetype3  C2: 未回收承租人咨询服务费 feetype3
  _this.voInfo && setItemStatus('planfeetype3', 'feetype3', 'C2:未回收承租人咨询服务费');
  // D1:第三方咨询服务费 advicefeetype24  D2: 未回收第三方咨询服务费 feetype24
  _this.voInfo && setItemStatus('planfeetype24', 'feetype24', 'D2:未回收第三方咨询服务费');
  // E1：销售服务费 advicefeetype26  E2：未回收销售服务费 feetype26
  _this.voInfo && setItemStatus('planfeetype26', 'feetype26', 'E2:未回收销售服务费');
  // F1:供应商贴息 advicefeetype25 F2: 未回收供应商贴息 feetype25
  _this.voInfo && setItemStatus('planfeetype25', 'feetype25', 'F2:未回收供应商贴息');
  // G1:留购价 advicefeetype4  G2: 未回收留购价 feetype4
  _this.voInfo && setItemStatus('planfeetype4', 'feetype4', 'G2:未回收留购价');
  // H1:保险费收入 advicefeetype21  H2: 未回收保险费收入 feetype21
  _this.voInfo && setItemStatus('planfeetype21', 'feetype21', 'H2:未回收保险费收入');
  // I1:其他收入 advicefeetype8  I2: 未回收其他收入 feetype8
  _this.voInfo && setItemStatus('planfeetype8', 'feetype8', 'I2:未回收其他收入');
  // M1:已到期未回收利息 adviceoverdueInterest M2:已到期未回收利息 overdueInterest
  _this.voInfo && _this.voInfo.addValidate('overdueInterestValid', (value, object) => {
    return new Promise((resolve, reject) => {
      const maxV = _this.voInfo.getValue('adviceoverdueInterest');
      if (value <= maxV) {
        resolve({ passed: true })
      } else {
        resolve({
          passed: false,
          message: 'M2:已到期未回收利息不能超过' + maxV
        })
      }
    })
  });
}

const setItemStatus = (n0, n1, t) => {
  if (_this.voInfo.getValue(n0) === 0) {
    _this.voInfo.setValueReadonly(n1, true)
  } else {
    const fundBeforeListRef = props.param.getSubRegionComponent && props.param.getSubRegionComponent('ContractTerminatePlanList') && props.param.getSubRegionComponent('ContractTerminatePlanList').fundBeforeListRef;
    const fundBeforeListVolist = fundBeforeListRef && fundBeforeListRef?._this?.volist;
    const fundBeforeListD = fundBeforeListVolist && fundBeforeListVolist.getData();
    if (fundBeforeListD && fundBeforeListD?.length) {
      const getObj = fundBeforeListD.filter(item => item.capitalScheduleType === n1);
      if (getObj.length) {
        const max = roundedNum(getObj[0].leftMoney, 2);
        !!(max === 0 ? true : max) && _this.voInfo.addValidate(n1 + 'Valid', (value, object) => {
          return new Promise((resolve, reject) => {
            if (!(max === 0 ? true : max) || value <= max) {
              resolve({ passed: true })
            } else {
              resolve({
                passed: false,
                message: t + '不能超过' + max
              })
            }
          })
        });
      }
    }
  }
}

// 进行四舍五入
const roundedNum = (v, i) => {
  const nv = Number(v)
  if (nv < 0) return Number('-' + Math.round(-nv * Math.pow(10, i)) / Math.pow(10, i))
  return Math.round(nv * Math.pow(10, i)) / Math.pow(10, i)
}

//修改右侧列金额时，触发重算动作
const changeV = () => {
  setTerminateFeeV(); // 提前结束款 计算
  setClaimV(); // 合同债权合计 计算
}

// 合同债权合计（建议） 计算
const setAdviceclaimV = () => {
  // 合同债权合计（建议）adviceclaim 合同债权合计（建议）= A1+B1+C1+D1+E1+F1+G1+H1+I1 -J1-K1+L1+M1+N1+O1+P1
  // A1:租前息、B1:手续费、C1:承租人咨询服务费、D1:第三方咨询服务费、E1：销售服务费、F1:供应商贴息、G1:留购价款、H1:保险费收入、
  // I1:其他收入、J1:承租人保证金金额、K1:第三方保证金金额、L1:已到期未回收本金、M1: 已到期未回收利息、N1:逾期罚息、O1未到期本金、P1:商定利息（建议）
  const v1 = _this.voInfo.getValue('advicefeetype9') + _this.voInfo.getValue('advicefeetype1') +
    _this.voInfo.getValue('advicefeetype3') + _this.voInfo.getValue('advicefeetype24') +
    _this.voInfo.getValue('advicefeetype26') + _this.voInfo.getValue('advicefeetype25') +
    _this.voInfo.getValue('advicefeetype4') + _this.voInfo.getValue('advicefeetype21') + _this.voInfo.getValue('advicefeetype8')
    //- _this.voInfo.getValue('advicefeetype2') - _this.voInfo.getValue('advicefeetype20') 
    + _this.voInfo.getValue('adviceoverduePrincipal') + _this.voInfo.getValue('adviceoverdueInterest') +
    _this.voInfo.getValue('adviceoverduePenaltyInterest') + _this.voInfo.getValue('adviceunduePrincipal') + _this.voInfo.getValue('adviceagreedInterest');
  _this.voInfo.setValue('adviceclaim', Number(v1.toFixed(2)));
}

// 合同债权合计 计算
const setClaimV = () => {
  // 合同债权合计claim  合同债权合计= A2+B2+C2+D2+E2+F2+G2+H2+I2 -J2-K2+L2+M2+N2+O2+P2
  // A2:未回收租前息、B2: 未回收手续费、C2: 未回收承租人咨询服务费、D2：未回收第三方咨询服务费、E2：未回收销售服务费、
  // F2:未回收供应商贴息、G2: 未回收留购价款、H2: 未回收保险费收入、I2: 未回收其他收入、J2: 已回收承租人保证金金额、
  // K2: 已回收第三方保证金金额、L2:已到期未回收本金、M2: 已到期未回收利息、N2: 未回收逾期罚息、O2:未到期本金、P2:商定利息
  const v2 = _this.voInfo.getValue('feetype9') + _this.voInfo.getValue('feetype1') +
    _this.voInfo.getValue('feetype3') + _this.voInfo.getValue('feetype24') +
    _this.voInfo.getValue('feetype26') + _this.voInfo.getValue('feetype25') +
    _this.voInfo.getValue('feetype4') + _this.voInfo.getValue('feetype21') + _this.voInfo.getValue('feetype8')
    //- _this.voInfo.getValue('feetype2') - _this.voInfo.getValue('feetype20')
    + _this.voInfo.getValue('overduePrincipal') + _this.voInfo.getValue('overdueInterest') +
    _this.voInfo.getValue('overduePenaltyInterest') + _this.voInfo.getValue('unduePrincipal') + _this.voInfo.getValue('agreedInterest');
  _this.voInfo.setValue('claim', Number(v2.toFixed(2)));
}

// 提前结束款(建议) 计算
const setAdviceTerminateFeeV = () => {
  // 提前结束款（建议）= A1+B1+C1+G1+H1+I1+L1+M1+N1+O1+P1
  // A1:未回收租前息、B1: 未回收手续费、C1: 未回收承租人咨询服务费、G1: 未回收留购价款、H1: 未回收保险费收入、I1: 未回收其他收入、
  // L1:已到期未回收本金、M1: 已到期未回收利息、N1: 未回收逾期罚息、O1:未到期本金、P1:商定利息（建议）
  const v3 = _this.voInfo.getValue('advicefeetype9') + _this.voInfo.getValue('advicefeetype1') +
    _this.voInfo.getValue('advicefeetype3') + _this.voInfo.getValue('advicefeetype4') +
    _this.voInfo.getValue('advicefeetype21') + _this.voInfo.getValue('advicefeetype8')
    //- _this.voInfo.getValue('feetype2')
    + _this.voInfo.getValue('adviceoverduePrincipal') +
    _this.voInfo.getValue('adviceoverdueInterest') + _this.voInfo.getValue('adviceoverduePenaltyInterest') +
    _this.voInfo.getValue('adviceunduePrincipal') + _this.voInfo.getValue('adviceagreedInterest');
  _this.voInfo.setValue('adviceterminateFee', Number(v3.toFixed(2)));
  let marginAmount = _this.voInfo.getValue('advicefeetype2');
  if(_this.voInfo.getValue('feetype2DeductionType') != "cashDeposit_type.1"){
    marginAmount = 0;
  }
  _this.voInfo.setValue('adviceterminateFeeExceptMargin', Number((v3 - marginAmount).toFixed(2)));
}

// 提前结束款 计算
const setTerminateFeeV = () => {
  // 提前结束款= A2+B2+C2+G2+H2+I2 +L2+M2+N2+O2+P2
  // A2:未回收租前息、B2: 未回收手续费、C2: 未回收承租人咨询服务费、G2: 未回收留购价款、H2: 未回收保险费收入、I2: 未回收其他收入、
  // L2:已到期未回收本金、M2: 已到期未回收利息、N2: 未回收逾期罚息、O2:未到期本金、P2:商定利息
  // 提前结束款terminateFee  默认=提前结束款（建议）
  const v3 = _this.voInfo.getValue('feetype9') + _this.voInfo.getValue('feetype1') +
    _this.voInfo.getValue('feetype3') + _this.voInfo.getValue('feetype4') +
    _this.voInfo.getValue('feetype21') + _this.voInfo.getValue('feetype8')
    //- _this.voInfo.getValue('feetype2')
    + _this.voInfo.getValue('overduePrincipal') +
    _this.voInfo.getValue('overdueInterest') + _this.voInfo.getValue('overduePenaltyInterest') +
    _this.voInfo.getValue('unduePrincipal') + _this.voInfo.getValue('agreedInterest');
  _this.voInfo.setValue('terminateFee', Number(v3.toFixed(2)));
  let marginAmount = _this.voInfo.getValue('feetype2');
  if(_this.voInfo.getValue('feetype2DeductionType') != "cashDeposit_type.1"){
    marginAmount = 0;
  }
  _this.voInfo.setValue('terminateFeeExceptMargin', Number((v3 - marginAmount).toFixed(2)));
}

// 判断是否是null或者undefined
const isNullUndefined = (v) => {
  return v === null || v === undefined;
}

// 约定终止日 值变触发方法
const onChange = (v) => {
  // 回写 收益指标中现终止日期
  // props.param.resultInfoRef.value.setTerminateDate(v);
  setSettlementPlanV();
}

const onDepositTypeChnage = (v) => {
  // 合同模板
  props.changeAgreementRef.value.getContractList();
  // 刷新提前结束指标
  setSettlementPlanV();
}

// 设置不可选的日期
const disabledDate = (current) => {
  // 计划日期 scheduleDate  回笼日期 actualPayDate
  const rentBeforeListVolist = props.param.getSubRegionComponent('ContractTerminatePlanList')?.rentBeforeListRef?._this?.volist;
  const rentBeforeListData = rentBeforeListVolist && rentBeforeListVolist.getData();
  if (rentBeforeListData && rentBeforeListData.length) {
    // 回笼日期 最大值
    const maxActualDateV = Math.max(...rentBeforeListData.map(item => new Date(item.actualPayDate).getTime()));
    // 计划日期 最小值
    const minScheduleDateV = Math.min(...rentBeforeListData.map(item => new Date(item.scheduleDate).getTime()));
    // 计划日期 最大值
    const maxScheduleDateV = Math.max(...rentBeforeListData.map(item => new Date(item.scheduleDate).getTime()));
    // 回笼日期有最大值以回笼日期最大值为准，否则以计划日期最小值为准
    let minV = minScheduleDateV;
    // 如果有回笼日期
    if (maxActualDateV) {
      // 获取等于最大回笼日期的list
      const list = rentBeforeListData.filter(item => new Date(item.actualPayDate).getTime() === maxActualDateV);
      // 获取list中最大的期数
      // const k = Math.max(...list.map(item => item.seqNo));
      // 刷选list中期数最大的一项
      // const itemK = list.filter(item => item.seqNo === k);
      // 获取 list中的回笼日期 的时间戳
      minV = dayjs(list[0].actualPayDate).valueOf();
    }
    // 以计划日期最大值为准
    const maxV = maxScheduleDateV;
    const start = dayjs(minV).startOf('day').valueOf();
    const end = dayjs(maxV).endOf('day').valueOf();
    const datastamp = current.toDate();
    if (datastamp >= start && datastamp <= end) return false
    return true
  } else {
    return false
  }
}

// 租金测算
const rentCalculate = () => {
  _this.voInfo.validate(error => {
    if (!error) {
      // 收到银票金额silverBillAmount   银票剩余期限silverBillTerm
      const silverBillAmountV = _this.voInfo.getData().silverBillAmount;
      const silverBillTermV = _this.voInfo.getData().silverBillTerm;
      if ((silverBillAmountV > 0 && silverBillTermV > 0) || (silverBillAmountV === null && silverBillTermV === null)) {
        rentCalculateAjax();
      } else {
        _this.$message.error('收到银票金额和银票剩余期限必须同时大于0或都为空，才可测算！');
      }
    }
  });
}

// 租金测算 ajax
const rentCalculateAjax = () => {
  const list = [];
  const obj = _this.voInfo.getData();
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      if (key === 'feetype2' || key === 'feetype20') {
        continue;
      }
      debugger;
      if (typeof obj[key] === 'number') {
        const map = {};
        map.feeType = key;
        map.planMoney = obj[key];
        list.push(map);
      }
    }
  }
  const rentListVolist = props.param.planListRef.value.contractTerminateRentListRef._this.volist; // 租金计划
  const rentListD = rentListVolist.getData(); // 租金计划的数据
  const terminateDateV = _this.voInfo.getValue('terminateDate'); // 约定终止日
  const minD = rentListD.filter(item => new Date(item.payDate).getTime() < new Date(terminateDateV).getTime()); // 租金计划中计划日期小于约定终止日的数据
  const silverPaymentListObj = [];
  minD.forEach(item => {
    const arr = {};
    if (item.receivedSilverAmt && item.silverRemainingTerm) {
      arr.rentList = item.times; // 期次
      arr.receivedSilverAmount = item.receivedSilverAmt; // 收到银票金额
      arr.remainingTerm = item.silverRemainingTerm; // 剩余期限(月)
      silverPaymentListObj.push(arr);
    }
  });
  // 收到银票金额silverBillAmount   银票剩余期限silverBillTerm
  if (_this.voInfo.getData().silverBillAmount > 0 && _this.voInfo.getData().silverBillTerm > 0) {
    const arr = {};
    const rentPlan = rentListD.filter(item => new Date(item.payDate).getTime() === new Date(terminateDateV).getTime());
    if (rentPlan.length > 0) {
      arr.rentList = rentPlan[0].times;
    } else if (minD.length < rentListD.length) {
      arr.rentList = minD.length + 1;
    } else {
      arr.rentList = minD.length;
    }
    arr.receivedSilverAmount = _this.voInfo.getData().silverBillAmount;
    arr.remainingTerm = _this.voInfo.getData().silverBillTerm;
    silverPaymentListObj.push(arr);

  }

  const d = {
    'contractApplyId': props.param.contractApplyId,
    'newContractApplyId': props.param.newContractApplyId,
    'terminateFundPlanList': list,
    'silverPaymentList': silverPaymentListObj,
    'depositReductType': _this.voInfo.getData().feetype2DeductionType, // 承租人保证金是否抵扣
    'thirdPartyDepositReduct': _this.voInfo.getData().feetype20DeductionType, // 第三方保证金是否抵扣
    'terminateDate': _this.voInfo.getData().terminateDate, // 约定终止日
    'agreedInterest': _this.voInfo.getData().agreedInterest, // 商定利息
  };
  checkAndDoRentCalculate(d,terminateDateV);
}


const checkAndDoRentCalculate = (d,t) => {
  const fundBeforeListVolist = props?.param?.getSubRegionComponent('ContractTerminatePlanList')?.fundBeforeListRef?._this?.volist;
  const fundBeforeListD = fundBeforeListVolist && fundBeforeListVolist.getData();
  // 获取资金收付计划（变更前）中的设备款 的数据
  const hasItem = fundBeforeListD.filter(item => item.capitalScheduleType === 'feetype10');
  // 提前结束日如果小于最大的设备款计划日期
  if (hasItem) {
    // 计划日期 最大值
    const maxScheduledateV = Math.max(...hasItem.map(item => new Date(item.scheduledate).getTime()));
    if (maxScheduledateV && dayjs(t).valueOf() < maxScheduledateV) {
      _this.$Modal.confirm({
        title: '提示',
        content: '录入的约定终止日<设备款的延期支付计划日期，是否将设备款的延期支付计划日期同步更新为约定终止日?',
        onOk: () => {
          checkUndueCorpusAndDoRentCalculate(d);
        },
      });
    } else {
      checkUndueCorpusAndDoRentCalculate(d);
    }
  } else {
    checkUndueCorpusAndDoRentCalculate(d);
  }
}

const checkUndueCorpusAndDoRentCalculate = (d) => {
  const unduePrincipalIsChanged = _this.voInfo.getValue('unduePrincipal') != _this.voInfo.getValue('adviceunduePrincipal');
  console.log("建议未到期本金"+ state.minUnduePrincipal);
  if (unduePrincipalIsChanged) {
    _this.$Modal.confirm({
      title: '提示',
      content: '实收本金+未到期本金+已到期未回收本金<原计划设备款-计划首付款，请确认是否修改?',
      onOk: () => {
        rentCalculateAjaxRest(d);
      }
    });
  } else {
    rentCalculateAjaxRest(d);
  }
}


const rentCalculateAjaxRest = (d) => {
  _this.$openLoading('租金测算中...');
  _this.$rest.post('/quot/terminateQuot', { ..._this.voInfo.getData(), ...d }, null, 'after').then((res) => {
    if (res.code === '00000000') {
      // 刷新收益指标
      props.param.resultInfoRef.value.detailRefresh();
      // 回写 收益指标中终止后XIRR、终止后XIRR全周期毛利
      // props.param.resultInfoRef.value.setResultInfo({xirr: decimalN('1', 8), fullCycleGrossProfit: decimalN('2', 2)});
      // 回写 收益指标中计算得出的值
      // props.param.resultInfoRef.value.computeResultInfo();
      // 刷新 租金计划 资金收付计划 现金流
      refreshPlayList();
      // 显示 撤销测算
      setIsShowCancel(true);
      _this.$Notify.success('测算成功！');
    } else {
      _this.$Notify.error(res.msg);
    }
    _this.$closeLoading();
  }).catch(e => {
    _this.$closeLoading();
    _this.$Notify.error(e.message);
  });
}

// 撤销测算
const rentCalculateCancle = () => {
  _this.$openLoading('撤销测算中...');
  _this.$rest.get(`/quot/rollbackTerminateQuot/${props.param.contractApplyId}/${props.param.newContractApplyId}`, null, 'after').then((res) => {
    _this.$Notify.success('撤销测算成功！');
    // 初始化 变更项
    // detailRefresh();
    // 刷新收益指标
    props.param.resultInfoRef.value.detailRefresh();
    // 回写 收益指标中终止后XIRR、终止后XIRR全周期毛利
    // props.param.resultInfoRef.value.setResultInfo({});
    // 刷新 租金计划 资金收付计划 现金流
    refreshPlayList();
    // 隐藏 撤销测算
    setIsShowCancel(false);
    _this.$closeLoading();
  }).catch(e => {
    _this.$Notify.error(e.message);
    _this.$closeLoading();
  });
}

const setIsShowCancel = (t) => {
  state.isShowCancel = t;
}

// 设置终止方案 变更项的值 
const setSettlementPlanV = (tp) => {
  if (_this?.voInfo?.getValue('terminateDate')) {
    const terminateDateV = _this.voInfo.getValue('terminateDate'); // P1:商定利息(建议)：adviceagreedInterest
    const agreedInterestV = _this.voInfo.getValue('agreedInterest') ? _this.voInfo.getValue('agreedInterest') : 0; // P2:商定利息：agreedInterest
    const isDepositDeductV = _this.voInfo.getValue('feetype2DeductionType') === "cashDeposit_type.1";
    const isThirdDepositDeductV = _this.voInfo.getValue('feetype20DeductionType') === "cashDeposit_type.1";
    _this.$rest.get(`/terminate/refreshTerminateList/${props.param.businessId}/${agreedInterestV}/${terminateDateV}/${isDepositDeductV}/${isThirdDepositDeductV}`, {}, null, 'after').then((res) => {
      if (res.code === '00000000') {
        const adviceList = [];
        res.data.forEach(item => {
          if (item.feeType.indexOf('advice') >= 0) {
            const adviceMap = {};
            adviceMap.feeType = item.feeType;
            adviceMap.feeMoney = item.feeMoney;
            adviceList.push(adviceMap);
          }
          if (item.feeType === "undueInterest") _this.voInfo.setValue(item.feeType, item.feeMoney);
          if (item.feeType === 'maxSilverBillAmount') {
            state.maxSilverBillAmount = item.feeMoney;
            // 收到有票金额验证
            _this.voInfo.validateItem('silverBillAmount');
          }

          if (item.feeType === 'minUnduePrincipal'){
            state.minUnduePrincipal = item.feeMoney;
            // 收到有票金额验证
            _this.voInfo.validateItem('unduePrincipal');
          }

          if (item.feeType === 'maxUnduePrincipal'){
            state.maxUnduePrincipal = item.feeMoney;
            // 收到有票金额验证
            _this.voInfo.validateItem('unduePrincipal');
          }
        });
        adviceList.forEach(item => {
          const feeType = item.feeType.replace("advice", "");
          const adviceFeeType = item.feeType;
          if (feeType !== tp && (isNullUndefined(_this.voInfo.getValue(feeType)) || _this.voInfo.getValue(feeType) === _this.voInfo.getValue(adviceFeeType))) {
            _this.voInfo.setValue(feeType, item.feeMoney);
          }
          (feeType !== tp) && _this.voInfo.setValue(adviceFeeType, item.feeMoney);
        })
        computeValue();
      } else {
        _this.$Notify.error("提前结束款项刷新失败，" + res.msg);
      }
    }).catch(e => {
      _this.$Notify.error(e.message);
      _this.$closeLoading();
    });
  }
}

// 保留几位小数
const decimalN = (v, n) => {
  const val = Number(v);
  return Number(val.toFixed(n));
}

// 刷新 租金计划 资金收付计划 现金流
const refreshPlayList = () => {
  const refs = props.param.planListRef.value;
  Object.keys(refs).forEach(item => {
    refs[item] && refs[item].tableRefresh && refs[item].tableRefresh();
  });
}

// 通过改变params 达到刷新detailInfo
const detailRefresh = () => {
  state.isRefresh = !state.isRefresh;
}

const render = () => {
  return (
    <Fieldset legend={'变更项'} showArrow={true}>
      <DetailInfo
        dataFormId="terminate-ContractSettlementPlan"
        formReady={formReady}
        dataReady={dataReady}
        contextPath="after"
        reading={props.readOnly || state.isShowCancel}
        params={{ isRefresh: state.isRefresh, businessId: props.businessId }}
        saveMessageEnable={false}
      />
      <Row style={{ display: props.readOnly ? 'none' : 'block' }}>
        <Col span={24} style={{ textAlign: 'center', display: state.isShowCancel ? 'none' : 'block' }}>
          <Button type="primary" onClick={rentCalculate}>租金测算</Button>
        </Col>
        <Col span={24} style={{ textAlign: 'center', display: state.isShowCancel ? 'block' : 'none' }}>
          <Button onClick={rentCalculateCancle}>撤销测算</Button>
          <span style={{ paddingLeft: '20px', fontSize: '12px', color: 'red' }}>若需调整变更项重新测算，请先点击【撤销测算】</span>
        </Col>
      </Row>
    </Fieldset>
  )
}

defineExpose({
  setIsShowCancel,
  _this,
  settlementPlanReady,
  state,
  setSettlementPlanV
})
</script>
