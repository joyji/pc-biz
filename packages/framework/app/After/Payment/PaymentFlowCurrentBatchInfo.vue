<template>
  <component :is='_renderPaymentFlowCurrentBatchInfo'></component>
</template>

<script lang="jsx" setup>
import {onUnmounted} from "vue"; // 引入

const _this = getCurrentInstance().proxy;
const props = defineProps(["actionId", "taskDefKey", "readOnly", "changePayChannel", "isShowResultInfo"]);

const insThis = {};

const state = reactive({
  settleModeDictItems: [],
  companyAccountList: [],// 本方账户信息
  companyAccountOptions: [],
})

// 清理
onUnmounted(() => {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

// 诉讼费类
const litigationCosts = ['LitigationCosts.Accept','LitigationCosts.Lawyer','LitigationCosts.Freight','LitigationCosts.Entrust',
  'LitigationCosts.Care','LitigationCosts.Tax','LitigationCosts.Sail','LitigationCosts.Notice','LitigationCosts.Eval',
  'LitigationCosts.Other','LitigationCosts.Travel','LitigationCosts.Maintaininsure','LitigationCosts.Maintainassure',
  'LitigationCosts.Maintain'];

const removeThirdLevelChildren = (obj, level = 1) => {
  if (Array.isArray(obj.children)) {
    obj.children = obj.children.map(child => {
      return removeThirdLevelChildren(child, level + 1)
    })
    if (obj.code === '110000' || obj.code === '120000' || obj.code === '310000' || obj.code === '500000' || level === 2) {
      delete obj.children
    }
  }
  return obj
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;

  // 省市码值过滤
  const addressDict = insThis.voInfo.getDictItems('counterAccountCity');
  insThis.voInfo.setItemDict('counterAccountCity', () => {
    return addressDict.map(i => removeThirdLevelChildren(i))
  })

  state.settleModeDictItems = insThis.voInfo.getDictItems('settleMode');
  insThis.voInfo.setItemOnChange('payChannel', payChannelOnchange);

  // 对方省市监听
  insThis.voInfo.setItemOnChange('counterAccountCity', changeCounterAccountCity);

  insThis.voInfo.setItemOnChange('belongCompany', belongCompanyOnchange);
}

const dataReady = async (voInfo) => {
  insThis.voInfo = voInfo;
  props.isShowResultInfo && props.isShowResultInfo();

  const payChannel = insThis.voInfo.getValue('payChannel');
  const belongCompany = insThis.voInfo.getValue('belongCompany') || '' // 所属公司

  payChannelOnchange(payChannel);

  // 对方账号
  if (!props.readOnly && (props.taskDefKey === 'PaymentApplyFlow_04')) { // 对方银行。默认自动反显，问题处理初岗可编辑且必填。
    setPayerAccount();
    insThis.voInfo.setValueReadonly('fundsUse', false);
  } else if (!props.readOnly && props.taskDefKey === 'PaymentApplyFlow_05') {
    insThis.voInfo.setValueReadonly('counterAccountBank', true);

    insThis.voInfo.setItemRequired('counterAccountCity', true);
    insThis.voInfo.setValueReadonly('counterAccountCity', false);
  } else {
    insThis.voInfo.setValueReadonly('counterAccountBank', true);

    insThis.voInfo.setItemRequired('counterAccountCity', false);
    insThis.voInfo.setValueReadonly('counterAccountCity', true);
  }

  const contractId = insThis.voInfo.getValue('contractId');// 合同编号
  const relationType = insThis.voInfo.getValue('relationType') ;

  try {
    const value = await _this.$rest.post(`/payment/getCompanyAccountList`, {contractId: contractId, lessorId: belongCompany}, {}, 'after');

    if (value && value.code === '00000000') {
      state.companyAccountList = value.data;
    } else {
      _this.$Message.error(value.message);
      return;
    }

    // 本方主体
    if (!props.readOnly && props.taskDefKey === 'PaymentApplyFlow_04' && litigationCosts.includes(relationType)) {
      insThis.voInfo.setValueReadonly('belongCompany', false);
      insThis.voInfo.setItemRequired('belongCompany',true);
    }

    // 本方账号
    if (!props.readOnly && (props.taskDefKey === 'PaymentApplyFlow_01' || props.taskDefKey === 'PaymentApplyFlow_03')) {
      setCompanyAccount(payChannel);
    } else {
      insThis.voInfo.setValueReadonly('companyAccountAlias', true);
    }
  } catch (error) {
    _this.$Message.error(error.message);
  }
}
/** 省市监听 */
const changeCounterAccountCity = (value) => {
  const province = insThis.voInfo.getDictItems('counterAccountCity').find(i => i.children && i.children.find(c => c.code === value));
  if (province) {
    insThis.voInfo.setValue('counterAccountProvince', province.code)
  } else {
    insThis.voInfo.setValue('counterAccountProvince', value)
  }
}

/** 本方主体监听 */
const belongCompanyOnchange = async (v) => {
  const relationType = insThis.voInfo.getValue('relationType') ;
  const contractId = insThis.voInfo.getValue('contractId');// 合同编号
  if (!props.readOnly && props.taskDefKey === 'PaymentApplyFlow_04' && litigationCosts.includes(relationType)) {
    if (v) {
      insThis.voInfo.setValue('companyAccountAlias', null);
      insThis.voInfo.setValue('companyAccountBank', null);
      insThis.voInfo.setValue('companyAccountName', null);
      insThis.voInfo.setValue('companyAccountNo', null);

      try {
        const value = await _this.$rest.post(`/payment/getCompanyAccountList`, {contractId: contractId, lessorId: v}, {}, 'after');

        if (value && value.code === '00000000') {
          state.companyAccountList = value.data;
        } else {
          _this.$Message.error(value.message);
        }
      } catch (error) {
        _this.$Message.error(error.message);
      }
    }
  }
}

/** 支付渠道监听 */
const payChannelOnchange = (value) => {
  if (!props.readOnly) {
    if (props.taskDefKey === 'PaymentApplyFlow_03') {
      // 自动支付接口调用失败 且不为04节点退回的场景，到达时可编辑且必输。
      if (insThis.voInfo.getValue("paymentFailReason") === '0' && insThis.voInfo.getValue("returnBack04") !== 'Y') {
        insThis.voInfo.setValueReadonly('payChannel', false);
        insThis.voInfo.setItemRequired('payChannel', true);

        insThis.voInfo.setValueReadonly('settleMode', false);
        insThis.voInfo.setItemRequired('settleMode', true);

        changeSettleModeDict(value);
        setCompanyAccount(value);// task02和task03节点可以编辑本方账户
      } else {
        insThis.voInfo.setValueReadonly('payChannel', true);
        insThis.voInfo.setItemRequired('payChannel', false);

        insThis.voInfo.setValueReadonly('settleMode', true);
        insThis.voInfo.setItemRequired('settleMode', false);
      }
    } else if (props.taskDefKey === 'PaymentApplyFlow_04' || props.taskDefKey === 'PaymentApplyFlow_05') {// 任何场景下可编辑且必输
      insThis.voInfo.setValueReadonly('payChannel', false);
      insThis.voInfo.setItemRequired('payChannel', true);

      insThis.voInfo.setValueReadonly('settleMode', false);
      insThis.voInfo.setItemRequired('settleMode', true);

      changeSettleModeDict(value);
    } else {
      insThis.voInfo.setValueReadonly('payChannel', true);
      insThis.voInfo.setItemRequired('payChannel', false);

      insThis.voInfo.setValueReadonly('settleMode', true);
      insThis.voInfo.setItemRequired('settleMode', false);
    }

    props.changePayChannel && props.changePayChannel(value);
  }
}

/** 支付渠道切换更改支付方式码值 */
const changeSettleModeDict = (value) => {
  if (value === 'ManualPayment') {
    // 人工支付
    insThis.voInfo.setItemDict('settleMode', () => {
      return state.settleModeDictItems;
    })
  } else {
    insThis.voInfo.setItemDict('settleMode', () => {
      return state.settleModeDictItems.filter(item => ['payfund6'].contains(item.code));
    });
    // 若支付通道是银企直连，枚举值：电汇，默认“电汇”；
    insThis.voInfo.setValue('settleMode', 'payfund6');
  }
}

/** 设置对方账户信息 */
const setPayerAccount = () => {

  insThis.voInfo.setValueReadonly('counterAccountName', false);
  insThis.voInfo.setValueReadonly('counterAccountBank', false);
  insThis.voInfo.setValueReadonly('counterAccountNo', false);
  insThis.voInfo.setValueReadonly('counterAccountCity', false);
  insThis.voInfo.setValueReadonly('counterAccountBankType', false);
  insThis.voInfo.setValueReadonly('counterAccountInterbankNo', false);

  insThis.voInfo.setItemRequired('counterAccountName', true);
  insThis.voInfo.setItemRequired('counterAccountBank', true);
  insThis.voInfo.setItemRequired('counterAccountNo', true);
  insThis.voInfo.setItemRequired('counterAccountCity', true);

  // 对方账号，可选择客户管理方的银行账户信息
  const payerId = insThis.voInfo.getValue("payerId");
  if (payerId) {// 诉讼费，没有支付对象
    insThis.voInfo.setItemSuffix('counterAccountNo', () => {
      return (
          <DataTablePicker
              dataFormId="cust-BankAccounts"
              pageSize={10}
              params={{id: payerId}}
              title='请选择对方账户名'
              contextPath='cust'
              onOk={(e, row) => {
                row && insThis.voInfo.setData({
                  counterAccountName: row.accountName,
                  counterAccountNo: row.bankAccountNo,
                  counterAccountBank: row.openingBank,
                  counterAccountInterbankNo: row.interbankNumber,
                  counterAccountProvince: row.province,
                  counterAccountCity: row.city,
                  counterAccountBankType: row.bankType
                });
              }}
          />
      );
    });
  }


  // 对方银行，可选择CBS同步的直连信息
  insThis.voInfo.setItemSuffix('counterAccountBank', () => {
    return (
        <DataTablePicker
            dataFormId="common-bankLine"
            pageSize={10}
            dataReady={dataReady1}
            formReady={(volist) => volist.addTemplate([<div
                style={{color: 'red'}}>若查询不到开户行信息，请联系系统管理员</div>])}
            contextPath='config'
            title='请选择开户行信息'
            onOk={(e, row) => {
              row && insThis.voInfo.setData({
                counterAccountBank: row.whlnam,// 开户行
                counterAccountInterbankNo: row.brdnbr,// 联行号
                counterAccountProvince: row.pvccod,// 省
                counterAccountCity: row.ctycod// 市
              });
            }}
        />
    );
  });
}

const dataReady1 = (voList) => {
  insThis.voList = voList
  insThis.voList.getData().forEach(element => {
    element.pvccod = element.pvccod + '0000'
  });
  // 省份
  insThis.pvccodDictItems = insThis.voList.getColumnDict('pvccod')
  const pvccodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length === 2)
  insThis.voList.setColumnDict('pvccod', pvccodDictItems1)
  // 城市
  insThis.ctycodDictItems = insThis.voList.getColumnDict('ctycod')
  const ctycodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length === 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
  insThis.voList.setColumnDict('ctycod', ctycodDictItems1)
}

/** 设置本方账户信息 */
const setCompanyAccount = (payChannel) => {

  if (payChannel === 'BankAndEnt') {// 网银支付
    const bankAccountList = state.companyAccountList ? state.companyAccountList.filter(item => item.unionPayment === 'Y') : [];

    if (bankAccountList && bankAccountList.length > 0) {
      state.companyAccountOptions = Object.keys(bankAccountList).map(item => {
        return {
          code: bankAccountList[item].accountNo,
          name: bankAccountList[item].bankAccountAlias + '(' + bankAccountList[item].accountNo + ')'
        }
      })
    }
  } else {
    if (state.companyAccountList && state.companyAccountList.length > 0) {
      state.companyAccountOptions = Object.keys(state.companyAccountList).map(item => {
        return {
          code: state.companyAccountList[item].accountNo,
          name: state.companyAccountList[item].bankAccountAlias + '(' + state.companyAccountList[item].accountNo + ')'
        }
      })
    }
  }

  insThis.voInfo.setValueReadonly('companyAccountAlias', false);
  if (props.taskDefKey === 'PaymentApplyFlow_03') {// 只有出纳节点，才是必填
    insThis.voInfo.setItemRequired('companyAccountAlias', true);
  }
  // 本方账号别名
  insThis.voInfo.setItemTemplate('companyAccountAlias', () => {
    return (
        <Select
            options={state.companyAccountOptions}
            placeholder="请输入"
            showArrow={false}
            filterOption={true}
            onChange={(value) => companyAccountOnChange(value)}
        />
    )
  }, false);
}

/** 本方账号别名 事件监听 */
const companyAccountOnChange = (value) => {
  // 开户人保存字段
  const accountList = state.companyAccountList ? state.companyAccountList.filter(item => item.accountNo === value) : [];

  if (accountList && accountList.length > 0) {
    insThis.voInfo.setValue('companyAccountAlias', accountList[0].bankAccountAlias);
    insThis.voInfo.setValue('companyAccountBank', accountList[0].bankName);
    insThis.voInfo.setValue('companyAccountName', accountList[0].bankAccountName);
    insThis.voInfo.setValue('companyAccountNo', accountList[0].accountNo);
  }
}

// -------------------对外接口---------------------------

/** 带必输校验的保存 */
const saveData = () => {
  return insThis.voInfo.saveData();
}
/** 不带必输校验的保存 */
const saveWithoutValidate = () => {
  return insThis.voInfo.saveWithoutValidate();
}
/** 获取支付渠道 */
const getPayChannel = () => {
  return insThis.voInfo.getValue('payChannel');
}
/** 获取结算方式 */
const getSettleMode = () => {
  return insThis.voInfo.getValue('settleMode');
}
/** 更新支付渠道只读控制 */
const changePayChannelReadonly = (flag) => {
  insThis.voInfo.setValueReadonly('payChannel', flag);
  insThis.voInfo.setItemRequired('payChannel', !flag);
}
/** 更新支付渠道只读控制 */
const changeSettleModeReadonly = (flag) => {
  insThis.voInfo.setValueReadonly('settleMode', flag);
  insThis.voInfo.setItemRequired('settleMode', !flag);
}
/** 更新对方省市只读控制 */
const changeCounterAccountCityReadonly = (flag) => {
  insThis.voInfo.setValueReadonly('counterAccountCity', flag);
  insThis.voInfo.setItemRequired('counterAccountCity', !flag);
}

const _renderPaymentFlowCurrentBatchInfo = () => {
  return (
      <DetailInfo
          dataFormId="payment-PaymentFlowCurrentBatchInfo"
          dataReady={dataReady}
          formReady={formReady}
          params={{actionId: props.actionId}}
          reading={props.readOnly}
          saveMessageEnable={false}
          contextPath={"after"}
      />
  )
}
defineExpose({
  saveData,
  saveWithoutValidate,
  getPayChannel,
  getSettleMode,
  changePayChannelReadonly,
  changeSettleModeReadonly,
  changeCounterAccountCityReadonly
})
</script>
<style lang='less'></style>