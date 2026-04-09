<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import dayjs from 'dayjs';

const props = defineProps([
  'newContractApplyId', 
  'beforeConditionInfoRef', // 变更前租赁条件 ref
  'beforeRentListRef', // 变更前租金计划 ref
  'afterRentListRef', // 变更后租金计划 ref
  'termChangeInfoRef',  // 变更信息 ref
  'afterFundListRef', // 变更后资金收付计划 ref
  'afterBenefitInfoRef', // 变更后收益指标 ref
  'noticeListChange', // 是否显示 起租通知书 函数
  'readOnly'
]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  interestCalcMethodDict: [],
  cashDepositTypeDict: [],
  depositReductTypeDisabled: [],
  thirdPartyDepositReductDisabled: [],
})

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  // 是否标准测算 standardCalculate  标准:quotation_type.1  非标准:quotation_type.2
  _this.voInfo.setItemOnChange('standardCalculate', (v) => {
    standardCalculate2();
    yearRateChange();
    equalRentChange();
    rentDayChange();
    afterRentListChange();
    interestCalcMethodChange();
    interestCalcUnitChange();
    whetherEqualPeriodReady();
    // 与租金计划表联动
    const termChangeInfoVoInfo = props.termChangeInfoRef && props.termChangeInfoRef.value._this.voInfo;
    if (termChangeInfoVoInfo) {
      const remainTermV = termChangeInfoVoInfo.getValue('remainTerm'); // 变更后剩余期数
      props.termChangeInfoRef.value.remainTermChange(remainTermV);
    }
  })
  // 利率表现方式 interestRateType 明示利率：rate_form.1 隐示利率：rate_form.2
  _this.voInfo.setItemOnChange('interestRateType', () => {
    equalRentChange();
    interestCalcMethodChange();
    interestCalcUnitChange();
    yearRateChange();
  });
  // 租金计期方式 whetherEqualPeriod 等期：equal_period.0 不等期：equal_period.1
  _this.voInfo.setItemOnChange('whetherEqualPeriod', (v) => {
    interestCalcMethodChange();
    interestCalcUnitChange();
    rentDayChange();
    afterRentListChange();
  });
  // 租金计算方式 interestCalcMethod 等额本金：rent_calc_type.1 等额租金：rent_calc_type.2 确定租金：rent_calc_type.3 确定本金：rent_calc_type.4
  _this.voInfo.setItemOnChange('interestCalcMethod', (v) => {
    equalRentChange();
    afterRentListChange();
    // 与租金计划表联动
    const termChangeInfoVoInfo = props.termChangeInfoRef && props.termChangeInfoRef.value._this.voInfo;
    if (termChangeInfoVoInfo) {
      const remainTermV = termChangeInfoVoInfo.getValue('remainTerm'); // 变更后剩余期数
      props.termChangeInfoRef.value.remainTermChange(remainTermV);
    }
  });
  // 保存住 租金计算方式 的字典
  state.interestCalcMethodDict = _this.voInfo.getDictItems('interestCalcMethod');
  // 保存住 承租人保证金是否抵扣 depositReductType / 第三方保证金是否抵扣 thirdPartyDepositReduct 的字典
  state.cashDepositTypeDict = _this.voInfo.getDictItems('depositReductType');
  // 重写 承租人保证金是否抵扣
  _this.voInfo.setItemTemplate('depositReductType', () => {
    return (
      <RadioBox options={state.cashDepositTypeDict} optionDisabled={state.depositReductTypeDisabled} />
    )
  });
  // 重写 第三方保证金是否抵扣
  _this.voInfo.setItemTemplate('thirdPartyDepositReduct', () => {
    return (
      <RadioBox options={state.cashDepositTypeDict} optionDisabled={state.thirdPartyDepositReductDisabled} />
    )
  });
  // 起租日startDate
  _this.voInfo.setItemOnChange('startDate', () => {
    startDateChange();
  });
  // 租金计算方式 interestCalcMethod 去掉清除按钮
  _this.voInfo.setItemAllowClear('interestCalcMethod', false);
}

const dataReady = () => {
  interestCalcMethodChange();
  interestCalcUnitChange();
  yearRateChange();
  equalRentChange();
  interestAdjustModeChange();
  rentDayChange();
  afterFundDataReady();
  whetherEqualPeriodReady();
  standardCalculate2();
  // 变更信息 
  const termChangeInfoVoinfo = props?.termChangeInfoRef?.value?._this?.voInfo;
  // 变更起始日 changeStartDate
  const remainTermV = termChangeInfoVoinfo?.getValue('remainTerm');
  !props?.readOnly && props?.termChangeInfoRef?.value?.remainTermChange(remainTermV);
}

// 初始化 承租人保证金是否抵扣 第三方保证金是否抵扣
const afterFundDataReady = () => {
  thirdPartyDepositReductChange();
  depositReductTypeChange();
  startDateChange();
  interestAdjustModeChange();
}

// 初始化 租金计划 计划日期
const afterRentListChangeReady = () => {
  !props.readOnly && afterRentListChange();
}

// 非标准时触发的方法
const standardCalculate2 = () => {
  const v = _this?.voInfo?.getValue('standardCalculate');
  const beforeConditionInfoVoInfo = props?.beforeConditionInfoRef?.value?._this?.voInfo;
  const startDateV = beforeConditionInfoVoInfo && beforeConditionInfoVoInfo.getValue('startDate');
  // 非标准时，利率表现方式不可编辑
  _this?.voInfo?.setValueReadonly('interestRateType', v === 'quotation_type.2');
  // “非标准测算”，则起租日可修改
  _this?.voInfo?.setValueReadonly('startDate', v !== 'quotation_type.2');
  // 标准时，还原为变更前租赁条件中的起租日
  if (v !== 'quotation_type.2') _this?.voInfo?.setValue('startDate', startDateV);
}

// 租金计期方式 
const whetherEqualPeriodReady = () => {
  // 变更前租赁条件 中租金计期方式 为不等期，则变更后租赁条件中租金计期方式 不可编辑
  const standardCalculateV = _this.voInfo && _this.voInfo.getValue('standardCalculate');
  const beforeConditionInfoVoInfo = props?.beforeConditionInfoRef?.value?._this?.voInfo;
  const termCalcMethodV = beforeConditionInfoVoInfo && beforeConditionInfoVoInfo.getValue('termCalcMethod');
  const is11 = termCalcMethodV === 'equal_period.1' && standardCalculateV === 'quotation_type.1';
  _this.voInfo && _this.voInfo.setValueReadonly('whetherEqualPeriod', is11 || standardCalculateV === 'quotation_type.2');
}

// 租金计算方式 
const interestCalcMethodChange = () => {
  // 利率表现方式的值
  const interestRateTypeV = _this.voInfo.getValue('interestRateType');
  // 租金计期方式的值
  const whetherEqualPeriodV = _this.voInfo.getValue('whetherEqualPeriod');
  // 是否标准测算 标准：quotation_type.1 
  const standardCalculateV = _this.voInfo && _this.voInfo.getValue('standardCalculate');
  if (standardCalculateV === 'quotation_type.1') {
    // 标准
    // 【租金计期方式=不等期】且【利率表现形式=明示利率】时，租金计算方式 默认为自定义本金，不可修改
    if (whetherEqualPeriodV === 'equal_period.1' && interestRateTypeV === 'rate_form.1') {
      _this.voInfo.setItemDict('interestCalcMethod', () => {
        return state.interestCalcMethodDict
      });
      _this.voInfo.setValue('interestCalcMethod', 'rent_calc_type.4');
      _this.voInfo.setValueReadonly('interestCalcMethod', true);
    }
    // 【租金计期方式=不等期】且【利率表现形式=隐含利率】时，租金计算方式 默认为自定义租金，不可修改
    if (whetherEqualPeriodV === 'equal_period.1' && interestRateTypeV === 'rate_form.2') {
      _this.voInfo.setItemDict('interestCalcMethod', () => {
        return state.interestCalcMethodDict
      });
      _this.voInfo.setValue('interestCalcMethod', 'rent_calc_type.3');
      _this.voInfo.setValueReadonly('interestCalcMethod', true);
    }
    // 【租金计期方式=等期】且【利率表现形式=明示利率】时，租金计算方式 可选项为等额租金/等额本金，默认等额租金，可修改
    if (whetherEqualPeriodV === 'equal_period.0' && interestRateTypeV === 'rate_form.1') {
      _this.voInfo.setItemDict('interestCalcMethod', () => {
        return state.interestCalcMethodDict.filter(item => ['rent_calc_type.1', 'rent_calc_type.2'].indexOf(item.code) > -1)
      });
      if (['rent_calc_type.1', 'rent_calc_type.2'].indexOf(_this.voInfo.getValue('interestCalcMethod')) < 0) _this.voInfo.setValue('interestCalcMethod', 'rent_calc_type.2');
      _this.voInfo.setValueReadonly('interestCalcMethod', false);
    }
    // 【租金计期方式=等期】且【利率表现形式=隐含利率】时，租金计算方式 可选项为等额租金/自定义租金，默认等额租金，可修改
    if (whetherEqualPeriodV === 'equal_period.0' && interestRateTypeV === 'rate_form.2') {
      _this.voInfo.setItemDict('interestCalcMethod', () => {
        return state.interestCalcMethodDict.filter(item => ['rent_calc_type.2', 'rent_calc_type.3'].indexOf(item.code) > -1)
      });
      if (['rent_calc_type.2', 'rent_calc_type.3'].indexOf(_this.voInfo.getValue('interestCalcMethod')) < 0) _this.voInfo.setValue('interestCalcMethod', 'rent_calc_type.2');
      _this.voInfo.setValueReadonly('interestCalcMethod', false);
    }
  } else {
    // 非标准
    _this.voInfo.setValueReadonly('interestCalcMethod', true);
  }
}

// 计息方式 按期计息：interest_calc_unit.0 按日计息：interest_calc_unit.1
const interestCalcUnitChange = () => {
  // 利率表现方式的值
  const interestRateTypeV = _this.voInfo.getValue('interestRateType');
  // 租金计期方式的值
  const whetherEqualPeriodV = _this.voInfo.getValue('whetherEqualPeriod');
  // 是否标准测算 标准：quotation_type.1 
  const standardCalculateV = _this.voInfo && _this.voInfo.getValue('standardCalculate');
  if (standardCalculateV === 'quotation_type.1') {
    // 标准
    // 【租金计期方式=等期】且【利率表现形式=明示利率】：默认按期计息，可修改
    if (whetherEqualPeriodV === 'equal_period.0' && interestRateTypeV === 'rate_form.1') {
      if (!_this.voInfo.getValue('interestCalcUnit')) _this.voInfo.setValue('interestCalcUnit', 'interest_calc_unit.0');
      _this.voInfo.setValueReadonly('interestCalcUnit', false);
    }
    // 【租金计期方式=等期】且【利率表现形式=隐含利率】：默认按期计息，不可修改
    if (whetherEqualPeriodV === 'equal_period.0' && interestRateTypeV === 'rate_form.2') {
      _this.voInfo.setValue('interestCalcUnit', 'interest_calc_unit.0');
      _this.voInfo.setValueReadonly('interestCalcUnit', true);
    }
    // 租金计期方式=不等期时，默认按日计息，不可修改 
    if (whetherEqualPeriodV === 'equal_period.1') {
      _this.voInfo.setValueReadonly('interestCalcUnit', true);
      _this.voInfo.setValue('interestCalcUnit', 'interest_calc_unit.1');
    }
  } else {
    // 非标准
    _this.voInfo.setValueReadonly('interestCalcUnit', true);
  }
}

// 年利率 yearRate
const yearRateChange = () => {
  // 是否标准测算的值
  const standardCalculateV = _this.voInfo.getValue('standardCalculate');
  // 利率表现方式的值
  const interestRateTypeV = _this.voInfo.getValue('interestRateType');
  if (standardCalculateV === 'quotation_type.1') {
    // 标准测算时
    _this.voInfo.setValueReadonly('yearRate', false);
    // 【标准测算】且【利率表现形式=明示利率】时，展示该字段，必输
    _this.voInfo.setItemRequired('yearRate', interestRateTypeV === 'rate_form.1');
    // 【标准测算】且【利率表现形式=隐含利率】时，不展示该字段，测算租金后反算利率
    if (interestRateTypeV === 'rate_form.2') {
      _this.voInfo.setValueReadonly('yearRate', true);
      nextTick(() => {
        _this.voInfo.setValue('yearRate', null);
      });
    }
  } else {
    // 非标准测算时，不展示该字段，也无需重算
    _this.voInfo.setItemRequired('yearRate', false);
    _this.voInfo.setValueReadonly('yearRate', true);
    nextTick(() => {
     _this.voInfo.setValue('yearRate', null);
    });
  }
}

// 每期租金 equalRent
const equalRentChange = () => {
  // 是否标准测算的值
  const standardCalculateV = _this.voInfo.getValue('standardCalculate');
  // 租金计算方式的值
  const interestCalcMethodV = _this.voInfo.getValue('interestCalcMethod');
  // 利率表现方式的值
  const interestRateTypeV = _this.voInfo.getValue('interestRateType');
  // 【标准测算】且【租金计算方式=等额租金】时展示该字段，必输，否则不展示 明示利率的时候隐藏每期租金
  const isEqualRent = standardCalculateV === 'quotation_type.1' && interestCalcMethodV === 'rent_calc_type.2' && interestRateTypeV === 'rate_form.2';
  _this.voInfo.setValueReadonly('equalRent', !isEqualRent);
  _this.voInfo.setItemRequired('equalRent', isEqualRent);
  nextTick(() => {
    if (!isEqualRent) _this.voInfo.setValue('equalRent', null);
  });
}

// 承租人保证金是否抵扣 depositReductType 期末抵扣: cashDeposit_type.1  期末返还: cashDeposit_type.2
const depositReductTypeChange = () => {
  // 变更后资金收付计划 数据
  const afterFundListVoInfo = props?.afterFundListRef?.value?._this?.voInfo;
  const afterFundListData = afterFundListVoInfo && afterFundListVoInfo.getData();
  // 承租人保证金金额大于剩余未还租金，则不支持更新为“期末抵扣”，系统报错提示“保证金大于剩余未还租金，不支持变更为期末抵扣！”；
  // 期末抵扣: cashDeposit_type.1 禁用
  // state.depositReductTypeDisabled = holderDepositV > rentReaminV ? ['cashDeposit_type.1'] : [''];
  // 若承租人保证金已抵扣租金/部分抵扣租金、或已退还/部分退还（可查询合同的资金计划中是否有已执行的保证金抵扣/保证金退还款项），则该字段不可编辑
  let readOnly = false;
  afterFundListData && afterFundListData.forEach(item => {
    // capitalScheduleType：款项类别  remainAmt：未收付金额
    // feetype16: 承租人保证金抵扣末期租金  feetype17: 承租人退还保证金
    if (['feetype16', 'feetype17'].includes(item.capitalScheduleType) && item.remainAmt === 0) readOnly = true;
  });
  // 变更前租赁条件 承租人保证金 holderDeposit为0，则 承租人保证金是否抵扣只读
  if (_this.voInfo && _this.voInfo.getValue('holderDeposit') === 0) readOnly = true;
  _this.voInfo && _this.voInfo.setValueReadonly('depositReductType', readOnly);
}

// 第三方保证金是否抵扣 thirdPartyDepositReduct 期末抵扣: cashDeposit_type.1  期末返还: cashDeposit_type.2
const thirdPartyDepositReductChange = () => {
  // 变更后资金收付计划 数据
  const afterFundListVoInfo = props?.afterFundListRef?.value?._this?.voInfo;
  const afterFundListData = afterFundListVoInfo && afterFundListVoInfo.getData();
  // 第三方保证金已抵扣租金/部分抵扣租金、或已退还/部分退还，则该字段不可编辑（更改字段码值时报错提示“保证金已抵扣/已退还，不支持该变更！”）
  let readOnly = false;
  afterFundListData && afterFundListData.forEach(item => {
    // capitalScheduleType：款项类别  remainAmt：未收付金额
    // feetype18: 第三方保证金抵扣  feetype19: 第三方保证金退还
    if (['feetype18', 'feetype19'].includes(item.capitalScheduleType) && item.remainAmt === 0) readOnly = true;
  });
  // 变更前租赁条件 第三方保证金 thirdPartyDeposit为0，则 第三方保证金是否抵扣只读
  if (_this.voInfo && _this.voInfo.getValue('thirdPartyDeposit') === 0) readOnly = true;
  _this.voInfo && _this.voInfo.setValueReadonly('thirdPartyDepositReduct', readOnly);
}

// 调息方式 interestAdjustMode 
// 明示利率等额租金: rate_adjust_type.1  
// 明示利率等额本金: rate_adjust_type.2  
// 按金额调息: rate_adjust_type.3  
// 按比例调息: rate_adjust_type.4  
// 固定本金按日调息: rate_adjust_type.5 
const interestAdjustModeChange = () => {
  // 变更前租金计划 voInfo
  const beforeRentVoInfo = props.beforeRentListRef?.value && props.beforeRentListRef?.value?._this?.voInfo;
  // 变更后租金计划 voInfo
  const afterRentVoInfo = props.afterRentListRef.value && props.afterRentListRef?.value?._this?.voInfo;
  // 调息方式 interestAdjustMode 值
  const interestAdjustModeV = _this.voInfo && _this.voInfo.getValue('interestAdjustMode');
  // 调息方式=按金额调息时展示租金增减金额 interestAdjustAmt
  const isInterestAdjustAmt = interestAdjustModeV === 'rate_adjust_type.3';
  beforeRentVoInfo && beforeRentVoInfo.setColumnVisible('interestAdjustAmt', isInterestAdjustAmt);
  afterRentVoInfo && afterRentVoInfo.setColumnVisible('interestAdjustAmt', isInterestAdjustAmt);
  // 调息方式=按比例调息时展示租金增减比例 interestAdjustRatio
  const isInterestAdjustRatio = interestAdjustModeV === 'rate_adjust_type.4';
  beforeRentVoInfo && beforeRentVoInfo.setColumnVisible('interestAdjustRatio', isInterestAdjustRatio);
  afterRentVoInfo && afterRentVoInfo.setColumnVisible('interestAdjustRatio', isInterestAdjustRatio);
  props?.beforeRentListRef?.value?.setTotal && props?.beforeRentListRef?.value?.setTotal();
  props?.afterRentListRef?.value?.setTotal && props?.afterRentListRef?.value?.setTotal();
}

// 起租日startDate 起租通知书是否显示
const startDateChange = () => {
  // 变更前租赁条件 起租日startDate
  const beforeConditionInfoVoInfo = props?.beforeConditionInfoRef?.value?._this?.voInfo;
  const beforeStartDateV = beforeConditionInfoVoInfo && beforeConditionInfoVoInfo.getValue('startDate');
  const startDateV = _this.voInfo && _this.voInfo.getValue('startDate');
  if (beforeStartDateV) {
    const is = new Date(beforeStartDateV).getTime() !== new Date(startDateV).getTime();
    props.noticeListChange(is);
  }
}

// 变更信息 变更后支付日 rentDay
const rentDayChange = () => {
  // 是否标准测算的值
  const standardCalculateV = _this.voInfo && _this.voInfo.getValue('standardCalculate');
  // 租金计期方式的值
  const whetherEqualPeriodV = _this.voInfo && _this.voInfo.getValue('whetherEqualPeriod');
  const termChangeInfoVoInfo = props?.termChangeInfoRef?.value && props?.termChangeInfoRef?.value?._this?.voInfo;
  // 【标准测算】且【租金计期方式=等期】时，展示该字段，可编辑，必输
  // 码值为1-31的正整数
  // 【租金计期方式=不等期】或【非标准测算】时，不展示该字段
  termChangeInfoVoInfo && termChangeInfoVoInfo.setItemVisible('rentDay', (standardCalculateV === 'quotation_type.1' && whetherEqualPeriodV === 'equal_period.0'));
  termChangeInfoVoInfo && termChangeInfoVoInfo.setItemRequired('rentDay', (standardCalculateV === 'quotation_type.1' && whetherEqualPeriodV === 'equal_period.0'));
}

// 租金计划 计划日期 planDate 租金金额 rent 本金金额 corpus
const afterRentListChange = () => {
  // 是否标准测算的值
  const standardCalculateV = _this.voInfo && _this.voInfo.getValue('standardCalculate');
  // 租金计期方式的值
  const whetherEqualPeriodV = _this.voInfo && _this.voInfo.getValue('whetherEqualPeriod');
  // 租金计算方式的值
  const interestCalcMethodV = _this.voInfo && _this.voInfo.getValue('interestCalcMethod');
  // 变更前租金计划 voInfo
  const beforeRentVoInfo = props?.beforeRentListRef?.value?._this?.voInfo;
  // 变更前租金计划 的数据
  const beforeRentData = beforeRentVoInfo && beforeRentVoInfo.getData();
  // 变更后租金计划 voInfo
  const afterRentVoInfo = props?.afterRentListRef?.value?._this?.voInfo;
  // 变更后租金计划 的数据
  const afterRentData = afterRentVoInfo && afterRentVoInfo.getData();
  // 变更信息 变更起始日 startDate
  const termChangeInfoVoInfo = props?.termChangeInfoRef?.value?._this?.voInfo;
  const changeStartDateV = termChangeInfoVoInfo && termChangeInfoVoInfo.getValue('changeStartDate');
  // 计划日期 planDate 【标准测算】且【租金计期方式=不等期】、或【非标准测算】时可编辑，必输；其他情况不可编辑
  const isPlanDateEdit = (standardCalculateV === 'quotation_type.2') || (standardCalculateV === 'quotation_type.1' && whetherEqualPeriodV === 'equal_period.1');
  // 租金金额 rent 【“标准测算”且“租金计算方式=自定义租金”】时可编辑，且必输；否则不可编辑，非必输
  const isRentEdit = standardCalculateV === 'quotation_type.1' && interestCalcMethodV === 'rent_calc_type.3';
  // 本金金额 corpus 【“标准测算”且“租金计算方式=自定义本金】、或【非标准测算】时可编辑，且为必输；否则不可编辑，非必输
  const isCorpusEdit = standardCalculateV === 'quotation_type.2' || (standardCalculateV === 'quotation_type.1' && interestCalcMethodV === 'rent_calc_type.4');
  // 利息金额 interest 【非标准测算】时可编辑，且必输 【标准测算】时不可编辑，非必输，反显测算结果
  const isInterestEdit = standardCalculateV === 'quotation_type.2';
  // 变更起始日之前租金计划不可编辑
  // k 找到第一个大于变更起始日 的数据 index
  if (!props.readOnly && beforeRentVoInfo && afterRentVoInfo && standardCalculateV) {
    const k = beforeRentData ? beforeRentData.findIndex(item => new Date(item.payDate).getTime() >= new Date(changeStartDateV).getTime()) : 0;
    // console.log(afterRentData, beforeRentData, k, 'afterRentData-55')
    // const canEditArr = afterRentData.slice(-(afterRentData.length - (k >= 0 ? k : 0)));
    afterRentData && afterRentData.forEach((item, i) => {
      // 计划日期 planDate 【标准测算】且【租金计期方式=不等期】、或【非标准测算】时可编辑，必输；其他情况不可编辑
      // 开启列编辑
      if ((i + 1) > k && isPlanDateEdit) {
        afterRentVoInfo.setColumnRequired('planDate', true);
        planDateType('DatePicker', k);
      }
      // 关闭列编辑
      if (!isPlanDateEdit || k < 0) {
        afterRentVoInfo.setColumnRequired('planDate', false);
        planDateType('Text', k);
      }

      // 租金金额 rent 【“标准测算”且“租金计算方式=自定义租金”】时可编辑，且必输；否则不可编辑，非必输
      if ((i + 1) > k && isRentEdit) {
        afterRentVoInfo.setCellEdit([item.__key], ['rent']);
        afterRentVoInfo.setColumnRequired('rent', true);
      }
      if (!isRentEdit || (i + 1) <= k || k < 0) {
        afterRentVoInfo.setCellReadOnly([item.__key], ['rent']);
        afterRentVoInfo.setColumnRequired('rent', false);
      }

      // 本金金额 corpus 【“标准测算”且“租金计算方式=自定义本金】、或【非标准测算】时可编辑，且为必输；否则不可编辑，非必输
      if ((i + 1) > k && isCorpusEdit) {
        afterRentVoInfo.setCellEdit([item.__key], ['corpus']);
        afterRentVoInfo.setColumnRequired('corpus', true);
      }
      if (!isCorpusEdit || (i + 1) <= k || k < 0) {
        afterRentVoInfo.setCellReadOnly([item.__key], ['corpus']);
        afterRentVoInfo.setColumnRequired('corpus', false);
      }

      // 利息金额 interest 【非标准测算】时可编辑，且必输 【标准测算】时不可编辑，非必输，反显测算结果
      if ((i + 1) > k && isInterestEdit) {
        afterRentVoInfo.setCellEdit([item.__key], ['interest']);
        afterRentVoInfo.setColumnRequired('interest', true);
      }
      if (!isInterestEdit || (i + 1) <= k || k < 0) {
        afterRentVoInfo.setCellReadOnly([item.__key], ['interest']);
        afterRentVoInfo.setColumnRequired('interest', false);
      }

      // 收到银票金额 receivedSilverAmt 若为首期租金，该字段只读
      if ((i + 1) > k && i !== 0 ) afterRentVoInfo.setCellEdit([item.__key], ['receivedSilverAmt']);
      if (i === 0 ) afterRentVoInfo.setCellReadOnly([item.__key], ['receivedSilverAmt']);

      // 银票剩余期限（月） remainingTerm 因为要跟收到银票金额同时有值或无值 所以首期也只读
      if ((i + 1) > k) afterRentVoInfo.setCellEdit([item.__key], ['remainingTerm']);
      if (i === 0 ) afterRentVoInfo.setCellReadOnly([item.__key], ['remainingTerm']);
    });
  }
}

// 变更后租金计划 计划日期planDate 设置不可选日期
const planDateType = (type, k) => {
  const afterRentListVoInfo = props?.afterRentListRef?.value?._this?.voInfo;
  if (type === 'DatePicker') {
    afterRentListVoInfo && afterRentListVoInfo.setRequiredColumnTemplate('planDate', (text, record, i) => {
      if (k >= 0 && i > k -1) {
        return (
          <DatePicker
            disabledDate={(current) => disabledDate(current, i)}
            value={text}
            readOnly={false}
            onChange={(value) => {
              afterRentListVoInfo.setCellData(record.__key, 'planDate', value);
              props?.afterRentListRef?.value?.showHighlight();
            }}
          />
        )
      } else {
        $('.no-required').parent().removeAttr('class');
        return (
          <Text readOnly={true} reading={true} value={text} class="no-required" />
        )
      }
    });
  } else {
    afterRentListVoInfo && afterRentListVoInfo.setColumnTemplate('planDate', (text, record, i) => {
      return (
        <Text readOnly={true} reading={true} value={text}/>
      )
    });
  }
}

// 设置不可选的日期
const disabledDate = (current, k) => {
  const afterRentListVoInfo = props.afterRentListRef?.value?._this?.voInfo;
  const termChangeInfoVoInfo = props.termChangeInfoRef?.value?._this?.voInfo;
  const changeStartDateV = termChangeInfoVoInfo && termChangeInfoVoInfo.getValue('changeStartDate'); // 变更起始日
  const startDateV = _this?.voInfo?.getValue('startDate'); // 起租日
  const datastamp = current.toDate(); // 当前日期
  const row = afterRentListVoInfo.getSelectedRow(); // 选中的行
  const afterRentListD = afterRentListVoInfo && afterRentListVoInfo.getData(); // 变更后租金计划数据
  const i = afterRentListD.findIndex(item => item.rentList === (row && row.rentList)); // 找到选中行的索引
  let start = dayjs(changeStartDateV).isAfter(dayjs(startDateV)) ? dayjs(changeStartDateV).valueOf() : dayjs(startDateV).valueOf(); // 变更起始日 起租日 中最大的时间戳
  // 选中行非首行
  if (k > 0) {
    const beforeD = afterRentListD.filter((item, m) => m < k); // 获取选中行前的所有行
    const max = Math.max(...beforeD.map(item => new Date(item.planDate).getTime()));// 选中行前的所有行中计划日期最大的时间戳
    const nextMax = dayjs(dayjs(max).format('YYYY-MM-DD')).add(1, 'day').valueOf(); // 最大的时间的下一天的时间戳
    start = nextMax > start ? nextMax : start;
  }
  if (datastamp >= start) return false // 可选
  return true // 不可选
}

const voInfoValidate = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.validate(error => {
      if (!error) {
        resolve && resolve('success');
      }
    });
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeAfterConditionInfo"
      formReady={formReady}
      dataReady={dataReady}
      saveMessageEnable={false}
      reading={props.readOnly}
      contextPath="after"
      params={{newContractApplyId: props.newContractApplyId}}
    />
  )
}

defineExpose({
  _this,
  afterFundDataReady,
  afterRentListChangeReady,
  voInfoValidate,
  whetherEqualPeriodReady,
  rentDayChange,
  standardCalculate2
})
</script>
