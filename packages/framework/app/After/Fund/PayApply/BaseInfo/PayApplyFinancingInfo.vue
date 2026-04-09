<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import { Select } from '@amix/components';
import { cache } from "@amix/tools";

let _this = getCurrentInstance().proxy;

const props = defineProps(['capitalScheduleId', 'stage', 'contractId', 'payId', 'payDetailId', 'taskDefKey', 'readOnly',]);
const state = reactive({ accountList: [], accountOptions: [] });

const user = cache.getUser();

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

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  //省市码值过滤
  let addressDict = _this.voInfo.getDictItems('counterAccountCity')
  _this.voInfo.setItemDict('counterAccountCity', () => {
    return addressDict.map(i => removeThirdLevelChildren(i))
  })


  // 项目经理角色
  const hasBusiManager = user?.roles?.filter(item => item.code === 'R0203').length > 0;

  // 商务经办角色
  const businessRoles = ['R0512', 'R0511', 'R0510'];
  const hasItem = user?.roles?.filter(item => businessRoles.includes(item.code)).length > 0;

  //结算方式码值
  _this.settleModeDictItems = JSON.parse(JSON.stringify(_this.voInfo.getDictItems('settleMode')));

  // 判断操作权限
  const roles = _this.$cache.getUser().roles;
  let businessflag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0512') {
          businessflag = true
      }
    })
  }

  //根据节点进行只读过滤
  if ((props.taskDefKey === 'PayApplyFlow_00' && hasBusiManager) || props.taskDefKey === 'PayApplyFlow_01' || props.taskDefKey === 'PayApplyFlow_01-1') {//项目经理节点/业务支持
    _this.voInfo.setValueReadonly('isThisPay', false);
    _this.voInfo.setValueReadonly('payChannel', true);
    _this.voInfo.setValueReadonly('settleMode', true);
    _this.voInfo.setValueReadonly('remark', true);
    _this.voInfo.setValueReadonly('counterAccountCity', true);
    _this.voInfo.setValueReadonly('companyAccountAliasCode', true);
    _this.voInfo.setValueReadonly('fundsUse', true);

    _this.voInfo.setItemRequired('isThisPay', true);
  } else if ((props.taskDefKey === 'PayApplyFlow_00' && hasItem) || props.taskDefKey === 'PayApplyFlow_02' || props.taskDefKey === 'PayApplyFlow_05') {//商务A、商务B
    _this.voInfo.setValueReadonly('isThisPay', false);
    _this.voInfo.setValueReadonly('payChannel', false);
    _this.voInfo.setValueReadonly('settleMode', false);
    _this.voInfo.setValueReadonly('remark', false);
    _this.voInfo.setValueReadonly('companyAccountAliasCode', false);
    _this.voInfo.setValueReadonly('fundsUse', false);
    _this.voInfo.setValueReadonly('counterAccountBankType', false);

    _this.voInfo.setItemRequired('isThisPay', true);
    _this.voInfo.setItemRequired('payChannel', true);
    _this.voInfo.setItemRequired('settleMode', true);
    _this.voInfo.setItemRequired('counterAccountCity', true);
    _this.voInfo.setItemRequired('companyAccountAliasCode', true);
    _this.voInfo.setItemRequired('fundsUse', true);
  } else {
    if (props.taskDefKey === 'PayApplyFlow_00') {
      _this.voInfo.setValueReadonly('isThisPay', false);
    } else {
      _this.voInfo.setValueReadonly('isThisPay', true);
    }
    _this.voInfo.setValueReadonly('payChannel', true);
    _this.voInfo.setValueReadonly('settleMode', true);
    _this.voInfo.setValueReadonly('remark', true);
    _this.voInfo.setValueReadonly('counterAccountCity', true);
    _this.voInfo.setValueReadonly('companyAccountAliasCode', true);
    _this.voInfo.setValueReadonly('fundsUse', true);
  }

  //项目经理节点、商务A、商务B可编辑对方账户等信息
  if (props.taskDefKey === 'PayApplyFlow_00' || props.taskDefKey === 'PayApplyFlow_01' || props.taskDefKey === 'PayApplyFlow_02' || props.taskDefKey === 'PayApplyFlow_05'){
    _this.voInfo.setValueReadonly('counterAccountNo', true);
    _this.voInfo.setValueReadonly('counterAccountCity', false);
    _this.voInfo.setValueReadonly('counterAccountBankType', false);

    if (props.taskDefKey === 'PayApplyFlow_00' && !businessflag){
      _this.voInfo.setValueReadonly('counterAccountCity', true);
      _this.voInfo.setValueReadonly('counterAccountBankType', true);
    }

    _this.voInfo.setItemRequired('counterAccountName', true);
    _this.voInfo.setItemRequired('counterAccountCity', true);
    _this.voInfo.setItemRequired('counterAccountNo', true);


    const payerId = _this.voInfo.getValue("payerId");
    _this.voInfo.setItemSuffix('counterAccountNo', () => {
      return (
          <DataTablePicker
              dataFormId="cust-BankAccounts"
              pageSize={10}
              params={{ id: payerId }}
              title='请选择对方账户名'
              contextPath='cust'
              onOk={(e, row) => {
                row && _this.voInfo.setData({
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

  // 根据支付通道切换结算方式
  _this.voInfo.setItemOnChange('payChannel', (value) => payChannelOnChange(value));
  //对方省市监听
  _this.voInfo.setItemOnChange('counterAccountCity', changeCounterAccountCity);

  _this.voInfo.setItemOnChange('companyAccountNo', (value) => changeCompanyAccountNo(value));
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;

  //省市初始化
  changeCounterAccountCity(_this.voInfo.getValue('counterAccountCity'));
  // 若实际投放金额为0，则支付通道为空，且不可编辑
  const payAmt = _this.voInfo.getValue('payAmt');
  if (!payAmt) {
    _this.voInfo.setItemRequired('payChannel', false);
    _this.voInfo.setItemRequired('settleMode', false);

    _this.voInfo.setValueReadonly('payChannel', true);
    _this.voInfo.setValueReadonly('settleMode', true);
  }

  //获取本方银行账户
  const companyAccountNo = _this.voInfo.getValue('companyAccountNo');
  const payChannel = _this.voInfo.getValue('payChannel');
  //支付渠道初始值
  payChannelOnChange(payChannel);
  changeCompanyAccountNo(companyAccountNo);


  _this.voInfo.setItemTips('paymentTerms', _this.voInfo.getValue('paymentTerms'));
}

const changeCounterAccountCity = (value) => {
  let province = _this.voInfo.getDictItems('counterAccountCity').find(i => i.children && i.children.find(c => c.code === value));
  if (province) {
    _this.voInfo.setValue('counterAccountProvince', province.code)
  } else {
    _this.voInfo.setValue('counterAccountProvince', value)
  }
}
const payChannelOnChange = (payChannel) => {
  if (payChannel === 'BankAndEnt') {
    _this.voInfo.setItemDict('settleMode', () => {
      return _this.settleModeDictItems.filter((item) =>
        ['payfund6'].contains(item.code)
      );
    });
    _this.voInfo.setValue('settleMode', 'payfund6');

    _this.voInfo.setItemRequired('companyAccountAliasCode', true);
    _this.voInfo.setValueReadonly('companyAccountAliasCode', true);
  } else {
    _this.voInfo.setItemDict('settleMode', () => {
      return _this.settleModeDictItems;
    });
    _this.voInfo.setValueReadonly('companyAccountAliasCode', false);
    _this.voInfo.setItemRequired('companyAccountAliasCode', false);
  }

  nextTick(()=>{
  //重新设置本方账户信息

    const lessorId = _this.voInfo.getValue('lessorId');//出租人编号
    if (payChannel === 'ManualPayment' && lessorId === '3') {
      _this.voInfo.setValueReadonly('companyAccountAliasCode', true);
      _this.voInfo.setValueReadonly('companyAccountNo', false);
      setCompanyAccountByManualPayment(payChannel);
    }else {
      _this.voInfo.setValueReadonly('companyAccountNo', true);
      setCompanyAccount(payChannel);
    }
  })
}


const changeCompanyAccountNo =async (value) =>{

  _this.$openLoading('',5000)
  const lessorId = _this.voInfo.getValue('lessorId');//出租人编号
  await _this.$rest.post(`/fund/payapply/getCompanyAccount/${lessorId}`, {}, null, 'after').then((value) => {
    if (value && value.code === '00000000') {
      state.accountList = value.data;
      _this.$closeLoading()
    }
  }).catch((error) => {
    _this.$Message.error(error.message || error);
    _this.$closeLoading()
  });

  const payChannel = _this.voInfo.getValue('payChannel');
  if (payChannel === 'ManualPayment' && lessorId === '3') {
    if (state.accountList && state.accountList.length > 0) {
      const accountObject =Object.keys(state.accountList).filter(item => state.accountList[item].accountNo === value);
      state.accountOptions = [{ code: state.accountList[accountObject].accountNo, name: state.accountList[accountObject].bankAccountAlias }]
      if (accountObject !== null){
        _this.voInfo.setValue('companyAccountAliasCode', state.accountList[accountObject].accountNo);
        _this.voInfo.setValue('companyAccountAlias', state.accountList[accountObject].bankAccountAlias);
        _this.voInfo.setValue('companyAccountBank', state.accountList[accountObject].bankName);
        _this.voInfo.setValue('companyAccountName', state.accountList[accountObject].bankAccountName);
        // _this.voInfo.setValue('companyAccountNo', state.accountList[accountObject].accountNo);
      }else {
        _this.voInfo.setValue('companyAccountAliasCode', '');
        _this.voInfo.setValue('companyAccountAlias', '');
        _this.voInfo.setValue('companyAccountBank', '');
        _this.voInfo.setValue('companyAccountName', '');
        // _this.voInfo.setValue('companyAccountNo', '');
      }
    }
  }
  //本方账号别名
  _this.voInfo.setItemTemplate('companyAccountAliasCode', () => {
    return (
        <Select
            options={state.accountOptions}
            placeholder="请输入"
            showArrow={false}
            filterOption={false}
            onChange={(value) => companyAccounOnChange(value)}
        />
    )
  }, false);

}


const setCompanyAccountByManualPayment = async (payChannel) => {
  _this.$openLoading('',5000)
  const lessorId = _this.voInfo.getValue('lessorId');//出租人编号

  await _this.$rest.post(`/fund/payapply/getCompanyAccountByManualPayment/${lessorId}`, {}, null, 'after').then((value) => {
    if (value && value.code === '00000000') {
      state.accountList = value.data;
      _this.voInfo.setItemDict('companyAccountNo',value.data);
      _this.$closeLoading()
    }
  }).catch((error) => {
    _this.$Message.error(error.message || error);
    _this.$closeLoading()
  });
}

/** 设置本方账户信息 */
const setCompanyAccount = async (payChannel) => {
  _this.$openLoading('',5000)
  const lessorId = _this.voInfo.getValue('lessorId');//出租人编号
  await _this.$rest.post(`/fund/payapply/getCompanyAccount/${lessorId}`, {}, null, 'after').then((value) => {
    if (value && value.code === '00000000') {
      state.accountList = value.data;
      _this.$closeLoading()
    }
  }).catch((error) => {
    _this.$Message.error(error.message || error);
    _this.$closeLoading()
  });

  //本方账号别名
  const companyAccountAliasCode = _this.voInfo.getValue('companyAccountAliasCode');
  //默认值
  if (payChannel === 'BankAndEnt') {//网银支付
    const lessorId = _this.voInfo.getValue('lessorId');//出租人编号
    const defaultAccount = state.accountList.find(item => lessorId === item.lessorId && item.accountPurpose !== null && item.accountPurpose.indexOf('LessorAccountPurpose.2') > -1);
    if (defaultAccount !== null) {
      state.accountOptions = [{ code: defaultAccount.accountNo, name: defaultAccount.bankAccountAlias }]
      if (!companyAccountAliasCode) {//原值为空
        if (defaultAccount) {
          _this.voInfo.setValue('companyAccountAliasCode', defaultAccount.accountNo);
          _this.voInfo.setValue('companyAccountAlias', defaultAccount.bankAccountAlias);
          _this.voInfo.setValue('companyAccountBank', defaultAccount.bankName);
          _this.voInfo.setValue('companyAccountName', defaultAccount.bankAccountName);
          _this.voInfo.setValue('companyAccountNo', defaultAccount.accountNo);
        } else {
          _this.voInfo.setValue('companyAccountAliasCode', '');
          _this.voInfo.setValue('companyAccountAlias', '');
          _this.voInfo.setValue('companyAccountBank', '');
          _this.voInfo.setValue('companyAccountName', '');
          _this.voInfo.setValue('companyAccountNo', '');
        }
      } else if (companyAccountAliasCode !== defaultAccount.accountNo) {
        if (defaultAccount) {
          _this.voInfo.setValue('companyAccountAliasCode', defaultAccount.accountNo);
          _this.voInfo.setValue('companyAccountAlias', defaultAccount.bankAccountAlias);
          _this.voInfo.setValue('companyAccountBank', defaultAccount.bankName);
          _this.voInfo.setValue('companyAccountName', defaultAccount.bankAccountName);
          _this.voInfo.setValue('companyAccountNo', defaultAccount.accountNo);
        } else {
          _this.voInfo.setValue('companyAccountAliasCode', '');
          _this.voInfo.setValue('companyAccountAlias', '');
          _this.voInfo.setValue('companyAccountBank', '');
          _this.voInfo.setValue('companyAccountName', '');
          _this.voInfo.setValue('companyAccountNo', '');
        }
      }
    } else {
      _this.voInfo.setValue('companyAccountAliasCode', '');
      _this.voInfo.setValue('companyAccountAlias', '');
      _this.voInfo.setValue('companyAccountBank', '');
      _this.voInfo.setValue('companyAccountName', '');
      _this.voInfo.setValue('companyAccountNo', '');
    }
  } else {
    if (state.accountList && state.accountList.length > 0) {
      const isInclude = companyAccountAliasCode && Object.keys(state.accountList).map(item => state.accountList[item].accountNo).some(item => companyAccountAliasCode === item);

      state.accountOptions = Object.keys(state.accountList).map(item => {
        return { code: state.accountList[item].accountNo, name: state.accountList[item].bankAccountAlias }
      })
      if (state.accountList.length === 1) {//长度为1，则证明只有一个账户
        _this.voInfo.setValue('companyAccountAliasCode', state.accountList[0].accountNo);
        _this.voInfo.setValue('companyAccountAlias', state.accountList[0].bankAccountAlias);
        _this.voInfo.setValue('companyAccountBank', state.accountList[0].bankName);
        _this.voInfo.setValue('companyAccountName', state.accountList[0].bankAccountName);
        _this.voInfo.setValue('companyAccountNo', state.accountList[0].accountNo);
      } else if (!isInclude) {
        _this.voInfo.setValue('companyAccountAliasCode', '');
        _this.voInfo.setValue('companyAccountAlias', '');
        _this.voInfo.setValue('companyAccountBank', '');
        _this.voInfo.setValue('companyAccountName', '');
        _this.voInfo.setValue('companyAccountNo', '');
      }
    }
  }

  //本方账号别名
  _this.voInfo.setItemTemplate('companyAccountAliasCode', () => {
    return (
      <Select
        options={state.accountOptions}
        placeholder="请输入"
        showArrow={false}
        filterOption={false}
        onChange={(value) => companyAccounOnChange(value)}
      />
    )
  }, false);
}

// 本方账号别名 事件监听
const companyAccounOnChange = (value) => {
  // 开户人保存字段
  const accountList = state.accountList ? state.accountList.filter(item => item.accountNo === value) : [];

  if (accountList && accountList.length > 0) {
    _this.voInfo.setValue('companyAccountAlias', accountList[0].bankAccountAlias);
    _this.voInfo.setValue('companyAccountBank', accountList[0].bankName);
    _this.voInfo.setValue('companyAccountName', accountList[0].bankAccountName);
    _this.voInfo.setValue('companyAccountNo', accountList[0].accountNo);
  } else {
    _this.voInfo.setValue('companyAccountAlias', '');
    _this.voInfo.setValue('companyAccountBank', '');
    _this.voInfo.setValue('companyAccountName', '');
    _this.voInfo.setValue('companyAccountNo', '');
  }
}

const save = () => {
  return _this.voInfo.saveData();
}

const getData = () => {
  return _this.voInfo.getData();
}

const _render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="payapply-PayApplyFinancingInfo"
        formReady={formReady}
        dataReady={dataReady}
        params={{
          capitalScheduleId: props.capitalScheduleId,
          payDetailId: props.payDetailId,
          contractId: props.contractId,
          stage: props.stage,
        }}
        contextPath="after"
        reading={props.readOnly}
      />
    </div>
  )
}

defineExpose({
  save,
  getData
})
</script>
