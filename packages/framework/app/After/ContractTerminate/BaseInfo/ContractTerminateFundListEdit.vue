<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const _this = getCurrentInstance().proxy;

const props = defineProps({
  id: {
    type: String,
    default: ''
  },
  newContractApplyId: {
    type: String,
    default: ''
  },
  param: {
    type: Object,
  },
  row: {
    type: Object,
  },
  baseThis: {
    type: Object,
  },
  getSubRegionComponent: {
    type: Object,
  }
});

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  const is10 = props.row.capitalScheduleType === 'feetype10';
  const bizTypeV = props.baseThis.voInfo.getValue('bizType');
  const arr = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'];
  const is = arr.includes(bizTypeV);
  if (is10 && is) {
    // 对方账户名称
    _this.voInfo.setItemSuffix('oppositeBankAccount', () => {
      return (
          <DataTablePicker
              dataFormId={'cust-credit_all_customer_bank_pick'}
              pageSize={10}
              title = '请选择对方账户名称'
              params={{custId: _this.voInfo.getValue('oppositeId')}}
              contextPath="cust"
              onOk={(e, row) => {
                row && _this.voInfo.setData({
                  oppsiteName: row.custName, // 收付对象
                  oppositeId: row.id,
                  oppositeBank: row.openingBank, // 对方银行
                  oppositeBankNo: row.interbankNumber, // 对方行号
                  oppositeBankAccount: row.accountName, // 对方账户名称
                  oppositeBankAccountNo: row.bankAccountNo, // 对方账号
                });
              }}
          />
      );
    });
  } else {
    const typeV = props.row.capitalScheduleType;
    // 收付对象
    _this.voInfo.setItemSuffix('oppsiteName', () => {
      return (
        <DataTablePicker
          //dataFormId={typeV === 'feetype22' ? 'cust-credit_third_customer_pick' : 'cust-credit_all_customer_pick'}
          dataFormId={typeV === 'feetype22' ? 'bigleaseafterearlytermination-BigLeaseAfterEarlyTermination_InsuranceBasicList' : 'bigleaseafterearlytermination-BigLeaseAfterEarlyTermination_NaturalLegalPersonBasicList'}
          pageSize={10}
          title = '请选择收付对象'
          contextPath="cust"
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              oppsiteName: row.custName, // 收付对象
              oppositeId: row.id,
              oppositeBank: row.openingBank, // 对方银行
              oppositeBankNo: row.interbankNumber, // 对方行号
              oppositeBankAccount: row.accountName, // 对方账户名称
              oppositeBankAccountNo: row.bankAccountNo, // 对方账号
            });
          }}
        />
      );
    });
    // 对方账户名称
    _this.voInfo.setItemSuffix('oppositeBankAccount', () => {
      return (
          <DataTablePicker
              dataFormId={typeV === 'feetype22' ? 'cust-credit_third_customer_bank_pick' : 'cust-credit_all_customer_bank_pick'}
              pageSize={10}
              params={{custId:_this.voInfo.getValue('oppositeId')}}
              title = '请选择对方账户名称'
              contextPath="cust"
              onOk={(e, row) => {
                row && _this.voInfo.setData({
                  oppsiteName: row.custName, // 收付对象
                  oppositeId: row.id,
                  oppositeBank: row.openingBank, // 对方银行
                  oppositeBankNo: row.interbankNumber, // 对方行号
                  oppositeBankAccount: row.accountName, // 对方账户名称
                  oppositeBankAccountNo: row.bankAccountNo, // 对方账号
                });
              }}
          />
      );
    });
  }
}

const save = () => {
  return new Promise((resolve, reject) => {
    // 款项名称
    const capitalScheduleTypeV = _this.voInfo.getValue('capital_schedule_type');
    // 针对“承租人保证金退还 feetype17”及“第三方保证金退还 feetype19”款项，校验修改后的收付对象是否与 
    // （租金/资金计划（变更前）-资金收付计划（变更前）-该款项对应的收付对象）一致
    const planList = props.getSubRegionComponent('ContractTerminatePlanList');
    const fundBeforeVolist = planList.fundBeforeListRef._this.volist;
    const fundBeforeData = fundBeforeVolist && fundBeforeVolist.getData();
    if (['feetype17', 'feetype19'].includes(capitalScheduleTypeV) && fundBeforeData && fundBeforeData.length) {
      // 获取 资金收付计划（变更前）中 该款项对应的数据
      const getItem = fundBeforeData.filter(item => item.capitalScheduleType === capitalScheduleTypeV);
      if (getItem && getItem.length) {
        // 收付对象 oppositeName
        if (getItem[0].oppositeName !== _this.voInfo.getValue('oppsiteName')) {
          const text = capitalScheduleTypeV === 'feetype17' ? '承租人保证金退还' : '第三方保证金退还';
          _this.$Message.info(text + '的收付对象了发生变化，请注意！')
        }
      }
    }
    _this.voInfo.saveData().then(res => {
      resolve && resolve(res);
    }).catch(e => {
    });
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="terminate-ContractTerminateFundInfo"
      params={{ id: props.id, newContractApplyId: props.newContractApplyId }}
      formReady={formReady}
      contextPath="after"
    />
  )
}

defineExpose({
  save,
})
</script>
