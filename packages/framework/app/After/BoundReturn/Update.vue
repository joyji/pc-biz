<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components";

import { reactive, useAttrs } from 'vue';

const _this = getCurrentInstance().proxy;

const props = defineProps({
  payDetailId: String,
  row: Object,
  lessorId: String,
  pmId: String
});

const attrs = useAttrs()
const state = reactive({
  companyAccountAlias: [],
  custAccountAlias: []
})

_this.roId = props.id;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  _this.dictItems = JSON.parse(JSON.stringify(_this.voInfo.getDictItems('settleMode')));
  _this.cityData = [];
  const userId = props.pmId;
  _this.voInfo.setItemSuffix('payer', () => {
    return (
        <DataTablePicker
            dataFormId="customer-selectCustList"
            params={{userId: userId}}
            contextPath="cust"
            pageSize={5}
            title={'选择客户'}
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                payerId: row.custId,
                payer: row.custName,
              });
            }}
        />
    );
  })

  await initCompanyAccount();
  await initCustAccount();
  await initSettleMode();

  _this.voInfo.setItemOnChange('companyAccountAlias', value => {
    accountAliasChange(value)
  });
  _this.voInfo.setItemOnChange('counterAccountBank', value => {
    accountCustChange(value)
  });
  _this.voInfo.setItemOnChange('payChannel', value => {
    payChannelChange(value)
  });
  _this.voInfo.setItemOnChange('payerId', value => {
    initCustAccount().then(()=>{
      const data = state.custAccountAlias.find(value1 => value1.isDefaultAccount==='Y')
      if (data)  {
        _this.voInfo.setValue('counterAccountBank',data.openingBank + "("+ data.bankAccountNo +")")
      }else {
        _this.voInfo.setValue('counterAccountBank','')

      }

    });
  });

  _this.voInfo.setItemOnChange('regaddressdetail', value => {
    changeCounterAccountCity(value)
  });
  _this.voInfo.setItemOnChange('payAmt', value => {
    changePayAmt(value)
  });
  _this.voInfo.setItemOnChange('payer', value => {
    changePayer(value)
  })
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  _this.voInfo.setData({ ...props.row });
  if (props.lessorId) {
    _this.voInfo.setValue('lessorId', props.lessorId);
  }

  const addressDict = _this.voInfo.getDictItems('regaddressdetail');
  _this.voInfo.setItemDict('regaddressdetail', () => {
    return addressDict.map(i => removeThirdLevelChildren(i))
  });

  const city = _this.voInfo.getValue('counterAccountCity');
  if (city !== null || city !== undefined) {
    _this.voInfo.setValue("regaddressdetail", city);
  };
}


const getData = () => {
  return _this.voInfo.getData();
}

const validate = (cb) => {
  _this.voInfo.validate(cb, _this.voInfo.getData(), true);
}

const removeThirdLevelChildren = (obj, level = 1) => {
  if (Array.isArray(obj.children)) {
    obj.children = obj.children.map(child => {
      return removeThirdLevelChildren(child, level + 1)
    });
    if (obj.code === '110000' || obj.code === '120000' || obj.code === '310000' || obj.code === '500000' || level === 2) {
      delete obj.children
    }
  }
  return obj;
}

// 默认初始化 公司主体 账户别名
const initCompanyAccount = () => {
  const paramObj = {
    payChannel: _this.voInfo.getData().payChannel ? _this.voInfo.getData().payChannel : props.row.payChannel,
    lessorId: _this.voInfo.getData().lessorId ? _this.voInfo.getData().lessorId : props.lessorId
  };
  return new Promise((resolve, reject) => {
    _this.voInfo.invoke('queryAllAccountInfo', paramObj).then((data) => {
      state.companyAccountAlias = data;
      _this.voInfo.setItemDict('companyAccountAlias', () => data.map(item => {
        return {
          ...item,
          code: item.bankAccountAlias + "(" + item.accountNo + ")",
          name: item.bankAccountAlias + "(" + item.accountNo + ")"
        }
      }));

      if (data.length === 1) {
        _this.voInfo.setValue('companyAccountAlias', data[0]?.bankAccountAlias + "(" + data[0]?.accountNo + ")")
        // 本方银行
        _this.voInfo.setValue('companyAccountBank', data[0]?.bankName)
        // 本方账户名称
        _this.voInfo.setValue('companyAccountName', data[0]?.bankAccountName)
        // 本方账号
        _this.voInfo.setValue('companyAccountNo', data[0]?.accountNo)
      };
      resolve()
    }).catch(e => [
      reject(e)
    ])
  })
}


const initCustAccount = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.invoke('queryCustAccountInfo', _this.voInfo.getData()).then((data) => {
      state.custAccountAlias = data
      _this.voInfo.setItemDict('counterAccountBank', () => data.map(item => {
        return {
          ...item,
          code: item.openingBank + "(" + item.bankAccountNo + ")",
          name: item.openingBank + "(" + item.bankAccountNo + ")"
        }
      }));
      resolve()
    }).catch(e => [
      reject(e)
    ])
  })
}

const initSettleMode = () => {
  const payChannel = _this.voInfo.getData().payChannel ? _this.voInfo.getData().payChannel : props.row.payChannel;
  if (payChannel === 'BankAndEnt') {
    _this.voInfo.setItemDict('settleMode', _this.dictItems.filter(item => item.code === 'payfund6'));
  }
}

const accountAliasChange = (value) => {
  state.companyAccountAlias.map(item => {
    if (value === item.bankAccountAlias + "(" + item.accountNo + ")") {
      // 本方银行
      _this.voInfo.setValue('companyAccountBank', item.bankName);
      // 本方账户名称
      _this.voInfo.setValue('companyAccountName', item.bankAccountName);
      // 本方账号
      _this.voInfo.setValue('companyAccountNo', item.accountNo);
    }
  })
}

const accountCustChange = (value) => {
  state.custAccountAlias.map(item => {
    if (value === item.openingBank + "(" + item.bankAccountNo + ")") {
      // 对方账户名称
      _this.voInfo.setValue('counterAccountName', item.accountName);
      // 对方账号
      _this.voInfo.setValue('counterAccountNo', item.bankAccountNo);
      // 对方联行号
      _this.voInfo.setValue('counterAccountInterbankNo', item.interbankNumber);
      // 对方省份
      _this.voInfo.setValue('counterAccountProvince', item.province);
      // 对方城市
      _this.voInfo.setValue('counterAccountCity', item.city);
      // 对方银行类型
      _this.voInfo.setValue('counterAccountBankType', item.bankType);
      // 对方省市
      _this.voInfo.setValue('regaddressdetail', item.regaddressdetail);
        //联行号
        _this.voInfo.setValue('counterAccountInterbankNo', item.interbankNumber);
      }else if (value === null || value === undefined ){
        //对方账户名称
        _this.voInfo.setValue('counterAccountName', '');
        //对方账号
        _this.voInfo.setValue('counterAccountNo', '');

    }
  })
}


const changeCounterAccountCity = (value) => {
  const province = _this.voInfo.getDictItems('regaddressdetail').find(i => (i.code === value) ||
    (i.children && i.children.find(c => c.code === value)));
  if (province) {
    _this.voInfo.setValue('counterAccountProvince', province.code)
  }
  _this.voInfo.setValue('counterAccountCity', value)
}

const payChannelChange = (value) => {
  // 银企直连
  if (value === 'BankAndEnt') {
    _this.voInfo.setValue('companyAccountAlias', null)
    // 本方银行
    _this.voInfo.setValue('companyAccountBank', null)
    // 本方账户名称
    _this.voInfo.setValue('companyAccountName', null)
    // 本方账号
    _this.voInfo.setValue('companyAccountNo', null)
    _this.voInfo.setValue('settleMode', 'payfund6')
    _this.voInfo.setItemDict('settleMode',_this.dictItems.filter(item => item.code === 'payfund6'))
  }else{
    _this.voInfo.setItemDict('settleMode',_this.dictItems)
  }
  // 调用一次
  initCompanyAccount();
}

const changePayAmt = (value) => {
  if (value) {
    const old = _this.voInfo.getValue('fundsUse');
    const lastPlusIndex = old.lastIndexOf(',');
    const prefix = old.slice(0, lastPlusIndex + 1);
    const newFundsUse = prefix + value;
    _this.voInfo.setValue('fundsUse', newFundsUse);
  }
}

const changePayer = (value) => {
  if (value) {
    const old = _this.voInfo.getValue('fundsUse');
    const firstPlusIndex = old.indexOf(',')
    const prefix = old.slice(firstPlusIndex);
    const newFundsUse = value + prefix;
    _this.voInfo.setValue('fundsUse', newFundsUse);
  }
}

const _render = () => {
  return (
    <DetailInfo
      dataFormId="boundreturn-update"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{ payDetailId: props.payDetailId }}
    />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  getData,
  validate
})
</script>
