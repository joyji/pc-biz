<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import numeral from 'numeral'
const props = defineProps(["param", "readOnly"]);
// 流程节点
const taskDefKey = props.param?.workflowTask?.taskDefKey;

const _this = getCurrentInstance().proxy;

const roles = _this.$cache.getUser().roles;

const state = reactive({
  payer: "",
  companyAccountList: [],
  companyAccountOptions: [],
  isNew: false,
  isOld: false,
  contractLessorName: null,
  statementLessorName:null
});

onMounted(() => {
  // 是 资产运营经办 角色 isProMagager： true 展示新 false 展示老
  if (taskDefKey === 'BankBillReturnApplyFlow_01') {
    state.isNew = !(props.param.isAssentManagerStart === undefined || props.param?.isAssentManagerStart);
    state.isOld = !state.isNew;
  } else if (taskDefKey === 'BankBillReturnApplyFlow_02') {
    state.isNew = true;
    state.isOld = true;
  } else {
    state.isNew = !(props.param.isAssentManagerStart === undefined || props.param?.isAssentManagerStart);
    state.isOld = true;
  }
})

const removeThirdLevelChildren = (obj, level = 1) => {
  if (Array.isArray(obj.children)) {
    obj.children = obj.children.map(child => {
      return removeThirdLevelChildren(child, level + 1)
    })
    if (obj.code === '110000' || obj.code === '120000' || obj.code === '310000' || obj.code === '500000' || level == 2) {
      delete obj.children
    }
  }
  return obj
}

const bankInfoFormReady = (voInfo) => {
  _this.bankInfoVoInfo = voInfo;
  _this.bankInfoVoInfo.setItemVisible("counterAccountBank", false);
  _this.bankInfoVoInfo.setItemVisible("counterAccountName", false);
  _this.bankInfoVoInfo.setItemVisible("counterAccountNo", false);
};

const bankInfoDataReady = (voInfo) => {
  _this.bankInfoVoInfo = voInfo;
  state.statementLessorName = _this.bankInfoVoInfo.getValue('companyAccountName');

  state.payer = _this.bankInfoVoInfo.getValue("payer");
  taskDefKey === "BankBillReturnApplyFlow_02" && !props.readOnly && _this.bankInfoVoInfo.setItemSuffix("statementNo", () => {
      return (
        <DataTablePicker
          params={{
            payId: props.param.payId,
            companyAccountName: state.contractLessorName? state.contractLessorName : ''
          }}
          dataFormId="fund-FundBankBillList"
          pageSize={10}
          contextPath="after"
          title="选择网银编号"
          onOk={(e, row) => {
            // 更新网银信息
            row &&
              _this.bankInfoVoInfo.setData({
                statementId: row.statementId, // 网银流水主键
                statementNo: row.statementNo,
                amount: row.amount,
                tradeDate: row.tradeDate,
                useAmt: row.useAmt,
                canUseAmt: row.canUseAmt,
                payer: row.payer,
                payId: props.param.payId,
                companyAccountName : row.companyAccountName,
                companyAccountNo: row.companyAccountNo,
                companyAccountBank: row.companyAccountBank

              });
            _this.payInfoVoInfo.setData({
              counterAccountBank: row.counterAccountBank,
              counterAccountName: row.counterAccountName,
              counterAccountNo: row.counterAccountNo
            });
            state.payer = row.payer;
            state.statementLessorName = row.companyAccountName;
            _this.returnInfoVoInfo.setData({
              payAmt: row.canUseAmt,
              statementId: row.statementId, // 网银流水主键
              counterAccountBank: row.counterAccountBank,
              counterAccountName: row.counterAccountName,
              counterAccountNo: row.counterAccountNo
            });
            _this.$rest.post(`/fund/bankbillreturn/getCompanyAndPayAccountsByCompanyAccountNo/${row.companyAccountNo}`, {}, {}, 'after').then((response) => {
              if (response.code === '00000000') {
                state.companyAccountList = response.data;
                // const accountList = response.data ? response.data.filter(item => item.accountNo === row.companyAccountNo) : [];
                // if (accountList && accountList.length > 0) {
                //   _this.returnInfoVoInfo.setValue('companyAccountAlias', accountList[0].bankAccountAlias);
                //   _this.returnInfoVoInfo.setValue('companyAccountAliasCode', accountList[0].accountNo);
                //   _this.returnInfoVoInfo.setValue('companyAccountBank', accountList[0].bankName);
                //   _this.returnInfoVoInfo.setValue('companyAccountName', accountList[0].bankAccountName);
                //   _this.returnInfoVoInfo.setValue('companyAccountNo', accountList[0].accountNo);
                // }
                payChannelOnChange(_this.returnInfoVoInfo.getValue("payChannel"), true);
              }
            }).catch((error) => {
              _this.$Message.error(error.message);
            });
          }}
        />
      );
    });
};

const payInfoFormReady = (voInfo) => {
  _this.payInfoVoInfo = voInfo;
  _this.payInfoVoInfo.setItemVisible("statementNo", false);
  _this.payInfoVoInfo.setItemVisible("tradeDate", false);
  _this.payInfoVoInfo.setItemVisible("amount", false);
  _this.payInfoVoInfo.setItemVisible("useAmt", false);
  _this.payInfoVoInfo.setItemVisible("canUseAmt", false);
  _this.payInfoVoInfo.setItemVisible("payer", false);
};

const returnInfoFormReady = (voInfo) => {
  _this.returnInfoVoInfo = voInfo;

  // 省市码值过滤
  const addressDict = _this.returnInfoVoInfo.getDictItems('counterAccountCity')
  _this.returnInfoVoInfo.setItemDict('counterAccountCity', () => {
    return addressDict.map(i => removeThirdLevelChildren(i))
  })

  // 只有经办岗才能修改
  if (!props.readOnly) {
    _this.returnInfoVoInfo.setItemSuffix("contractNo", () => {
      return (
        <DataTablePicker
          params={{
            lessorName: state.statementLessorName? state.statementLessorName : '',
            payId: props.param.payId,
          }}
          dataFormId="fund-BankBillReturnContractList"
          pageSize={10}
          contextPath="after"
          title="选择业务合同"
          onOk={(e, row) => {
            state.contractLessorName = row.lessorName;
            const payAmt = _this.returnInfoVoInfo.getValue("payAmt");
            const currency = (payAmt === null || payAmt === '') ? '0.00' : numeral(payAmt).format('0.00');
            row &&
              _this.returnInfoVoInfo.setData({
                contractId: row.contractId,
                contractNo: row.contractNo,
                custName: row.custName,
                rentBalance: row.rentBalance,
                penaltyBalance: row.penaltyBalance,
                purchaseBalance: row.purchaseBalance,
                openAmt: row.openAmt,
                fundsUse: state.payer + "," + row.contractNo + "," + currency// 系统自动生成，规则为：付款人+业务合同编号+本次退还金额
              });
          }}
        />
      );
    });

    _this.returnInfoVoInfo.setItemSuffix("counterAccountBank", () => {
      return (
        <DataTablePicker
          dataFormId="common-bankLine"
          pageSize={10}
          dataReady={dataReady1}
          formReady={(volist)=>volist.addTemplate([<div style={{color:'red'}}>若查询不到开户行信息，请联系系统管理员</div>])}
          contextPath='config'
          title='请选择开户行信息'
          onOk={(e, row) => {
            row && _this.returnInfoVoInfo.setData({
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
  // 支付通道事件监听
  _this.returnInfoVoInfo.setItemOnChange("payChannel", (value) => payChannelOnChange(value, true));

  // 支付金额事件监听
  _this.returnInfoVoInfo.setItemOnChange("payAmt", (value) => {
    const currency = (value === null || value === '') ? '0.00' : numeral(value).format('0.00');

    if (_this.returnInfoVoInfo.getValue("contractNo")) {
      _this.returnInfoVoInfo.setValue("fundsUse", state.payer + "," + _this.returnInfoVoInfo.getValue("contractNo") + "," + currency);
    } else {
      _this.returnInfoVoInfo.setValue("fundsUse", state.payer + "," + currency);
    }
  });

  // 对方省市监听
  _this.returnInfoVoInfo.setItemOnChange('counterAccountCity', changeCounterAccountCity);
};

const dataReady1 = (voList) => {
  _this.voList = voList
  _this.voList.getData().forEach(element => {
    element.pvccod = element.pvccod + '0000'
  });
  // 省份
  _this.pvccodDictItems = _this.voList.getColumnDict('pvccod')
  const pvccodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length == 2)
  _this.voList.setColumnDict('pvccod', pvccodDictItems1)
  // 城市
  _this.ctycodDictItems = _this.voList.getColumnDict('ctycod')
  const ctycodDictItems1 = _this.pvccodDictItems.filter(item => item.sortCode.length == 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
  _this.voList.setColumnDict('ctycod', ctycodDictItems1)
}

const returnInfoDataReady = (voInfo) => {
  _this.returnInfoVoInfo = voInfo;
  // 初始加载我司银行账户
  _this.$rest.post(`/fund/bankbillreturn/getCompanyAndPayAccount/${props.param.payId}`, {}, {}, 'after').then((response) => {
    if (response.code === '00000000') {
      state.companyAccountList = response.data;
    }
    // 支付通道初始化
    payChannelOnChange(_this.returnInfoVoInfo.getValue("payChannel"), false);

  }).catch((error) => {
    _this.$Message.error(error.message);
  });

  // 省市初始化
  changeCounterAccountCity(_this.returnInfoVoInfo.getValue('counterAccountCity'));
  state.contractLessorName = _this.returnInfoVoInfo.getValue('lessorName');
}

const statementInfoFormReady = (voList) => {
  _this.statementInfo = voList
  _this.statementInfo.setItemOnChange('applyDesc', (value) => {
    _this.billReturnInfo.setValue('applyDesc', _this.statementInfo.getValue('applyDesc'));
  })
}

const billReturnInfoFormReady = (voList) => {
  _this.billReturnInfo = voList
  // 只有经办岗才能修改
  if (!props.readOnly) {
    _this.billReturnInfo.setItemSuffix("contractNo", () => {
      return (
        <div class="contractNoBox">
          <DataTablePicker
            params={{
              payId: props.param.payId,
              lessorName: state.statementLessorName? state.statementLessorName : '',
            }}
            dataFormId="fund-BankBillReturnContractList"
            pageSize={10}
            contextPath="after"
            title="选择业务合同"
            showClearBtn={true}
            clear={() => {
              _this.billReturnInfo.setData({
                contractId: '',
                contractNo: '',
                custName: ''
              });
            }}
            onOk={(e, row) => {
              state.contractLessorName = row.lessorName;
              row &&
                _this.billReturnInfo.setData({
                  contractId: row.contractId,
                  contractNo: row.contractNo,
                  custName: row.custName
                });
            }}
          />
        </div>
      );
    });
  }
}

/** 支付通道事件监听 */
const payChannelOnChange = (value, isInit) => {
  if (value === "BankAndEnt") {
    // 银企直连
    _this.returnInfoVoInfo.setItemRequired("counterAccountBankType", true);
    _this.returnInfoVoInfo.setItemRequired("counterAccountProvince", true);
    _this.returnInfoVoInfo.setItemRequired("counterAccountCity", true);
    _this.returnInfoVoInfo.setItemRequired("counterAccountInterbankNo", false);
    _this.returnInfoVoInfo.setValueReadonly('companyAccountAliasCode', true);
    _this.returnInfoVoInfo.setValueReadonly('companyAccountAlias', true);

    // 设置本方账号为银企直连账号
    const bankAccountList = state.companyAccountList ? state.companyAccountList.filter(item => item.unionPayment === 'Y'
        && item.accountPurpose && item.accountPurpose.includes('LessorAccountPurpose.2')) : [];
    if (bankAccountList && bankAccountList.length > 0) {
      state.companyAccountOptions = Object.keys(bankAccountList).map(item => {
        return { code: bankAccountList[item].accountNo, name: bankAccountList[item].bankAccountAlias }
      });
      // 初始化银企直连本方账户信息
      if (isInit) {
        if (bankAccountList.length === 1) {// 长度为1，则证明只有一个银企直连账户
          _this.returnInfoVoInfo.setValue('companyAccountAliasCode', bankAccountList[0].accountNo);
          _this.returnInfoVoInfo.setValue('companyAccountAlias', bankAccountList[0].bankAccountAlias);
          _this.returnInfoVoInfo.setValue('companyAccountBank', bankAccountList[0].bankName);
          _this.returnInfoVoInfo.setValue('companyAccountName', bankAccountList[0].bankAccountName);
          _this.returnInfoVoInfo.setValue('companyAccountNo', bankAccountList[0].accountNo);
        } else {
          // _this.returnInfoVoInfo.setValue('companyAccountAliasCode', '');
          // _this.returnInfoVoInfo.setValue('companyAccountAlias', '');
          // _this.returnInfoVoInfo.setValue('companyAccountBank', '');
          // _this.returnInfoVoInfo.setValue('companyAccountName', '');
          // _this.returnInfoVoInfo.setValue('companyAccountNo', '');
        }
      }
    } else {
      _this.returnInfoVoInfo.setValue('companyAccountAliasCode', '');
      _this.returnInfoVoInfo.setValue('companyAccountAlias', '');
      _this.returnInfoVoInfo.setValue('companyAccountBank', '');
      _this.returnInfoVoInfo.setValue('companyAccountName', '');
      _this.returnInfoVoInfo.setValue('companyAccountNo', '');
    }
  } else {
    _this.returnInfoVoInfo.setItemRequired("counterAccountBankType", false);
    _this.returnInfoVoInfo.setItemRequired("counterAccountProvince", false);
    _this.returnInfoVoInfo.setItemRequired("counterAccountCity", false);
    _this.returnInfoVoInfo.setItemRequired("counterAccountInterbankNo", false);
    _this.returnInfoVoInfo.setValueReadonly('companyAccountAliasCode', false);
    _this.returnInfoVoInfo.setValueReadonly('companyAccountAlias', false);

    if (state.companyAccountList && state.companyAccountList.length > 0) {
      state.companyAccountOptions = Object.keys(state.companyAccountList).map(item => {
        return { code: state.companyAccountList[item].accountNo, name: state.companyAccountList[item].bankAccountAlias }
      })
    }
    // 设初始值
    if (isInit) {
      // _this.returnInfoVoInfo.setValue("companyAccountAlias", '');
      // _this.returnInfoVoInfo.setValue("companyAccountAliasCode", '');
      // _this.returnInfoVoInfo.setValue("companyAccountNo", '');
      // _this.returnInfoVoInfo.setValue("companyAccountBank", '');
      // _this.returnInfoVoInfo.setValue("companyAccountName", '');
    }
  }

  // 本方账号别名
  _this.returnInfoVoInfo.setItemTemplate('companyAccountAliasCode', () => {
    return (
      <Select
        options={state.companyAccountOptions}
        placeholder="请输入"
        showArrow={false}
        filterOption={false}
        onChange={(value) => companyAccounOnChange(value)}
      />
    )
  }, false);

  _this.returnInfoVoInfo.setValue('companyAccountAliasCode', _this.returnInfoVoInfo.getValue('companyAccountNo'));
};


// 本方账号别名 事件监听
const companyAccounOnChange = (value) => {
  // 开户人保存字段
  const accountList = state.companyAccountList ? state.companyAccountList.filter(item => item.accountNo === value) : [];
  if (accountList && accountList.length > 0) {
    _this.returnInfoVoInfo.setValue('companyAccountAlias', accountList[0].bankAccountAlias);
    _this.returnInfoVoInfo.setValue('companyAccountBank', accountList[0].bankName);
    _this.returnInfoVoInfo.setValue('companyAccountName', accountList[0].bankAccountName);
    _this.returnInfoVoInfo.setValue('companyAccountNo', accountList[0].accountNo);
  }
}

const changeCounterAccountCity = (value) => {
  const province = _this.returnInfoVoInfo.getDictItems('counterAccountCity').find(i => i.children && i.children.find(c => c.code === value));
  if (province) {
    _this.returnInfoVoInfo.setValue('counterAccountProvince', province.code)
  } else {
    _this.returnInfoVoInfo.setValue('counterAccountProvince', value)
  }
}

const savePayInfoWithoutValidate = () => {
  return _this.returnInfoVoInfo.saveWithoutValidate();
};

const savePayInfo = () => {
  return _this.returnInfoVoInfo.saveData();
};

const getPayId = () => {
  return props.param.payId;
};

const render = () => {
  return (
    <div>
      <Fieldset legend={"申请信息"} showArrow={true} style={{ display: state.isNew ? "block" : "none"}}>
        <DetailInfo
          dataFormId="fund-FundStatementInfoForReturnNotAsset"
          formReady={statementInfoFormReady}
          reading={!(taskDefKey === 'BankBillReturnApplyFlow_01') || props.readOnly}
          saveMessageEnable={false}
          params={{
            payId: props.param.payId,
          }}
          contextPath={"after"}
        />
      </Fieldset>
      <Fieldset legend={"退款信息"} showArrow={true} style={{ display: state.isOld ? "none" : "block"}}>
        <DetailInfo
          dataFormId="fund-FundBankBillReturnInfoNotAsset"
          formReady={billReturnInfoFormReady}
          saveMessageEnable={false}
          params={{
            payId: props.param.payId,
          }}
          contextPath={"after"}
        />
      </Fieldset>
      <Fieldset legend={"网银信息"} showArrow={true} style={{ display: state.isOld ? "block" : "none"}}>
        <DetailInfo
          dataFormId="fund-FundStatementInfoForReturn"
          formReady={bankInfoFormReady}
          dataReady={bankInfoDataReady}
          saveMessageEnable={false}
          params={{
            payId: props.param.payId,
          }}
          contextPath={"after"}
        />
      </Fieldset>
      <Fieldset legend={"来款信息"} showArrow={true} style={{ display: state.isOld ? "block" : "none"}}>
        <DetailInfo
          dataFormId="fund-FundStatementInfoForReturn"
          formReady={payInfoFormReady}
          params={{
            payId: props.param.payId,
          }}
          contextPath={"after"}
        />
      </Fieldset>
      <Fieldset legend={"退款信息"} showArrow={true} style={{ display: state.isOld ? "block" : "none"}}>
        <DetailInfo
          dataFormId="fund-FundBankBillReturnInfo"
          formReady={returnInfoFormReady}
          dataReady={returnInfoDataReady}
          params={{
            payId: props.param.payId,
          }}
          reading={props.readOnly}
          saveMessageEnable={false}
          contextPath={"after"}
        />
      </Fieldset>
    </div>
  );
};

defineExpose({
  savePayInfoWithoutValidate,
  savePayInfo,
  getPayId,
  props,
  _this
});
</script>

<style lang="less" scoped>
:deep(.contractNoBox .btnTableClear span) {
  font-size: 12px;
}
</style>
