<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

const props = defineProps(['newContractApplyId', 'row', 'baseInfoRef']);

const _this = getCurrentInstance().proxy;

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  const is10 = props.row.capitalScheduleType === 'feetype10';
  const bizTypeV = props.baseInfoRef.value._this.voInfo.getValue('bizType');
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
                  oppositeName: row.custName, // 收付对象
                  oppositeId: row.id,
                  oppositeBank: row.openingBank, // 对方银行
                  oppositeBankAccount: row.accountName, // 对方账户名称
                  oppositeBankAccountNo: row.bankAccountNo, // 对方账号
                  oppositeBankNo:row.interbankNumber
                });
              }}
          />
      );
    });
  } else {
    const typeV = props.row.capitalScheduleType;
    // 收付对象 
    _this.voInfo.setItemSuffix('oppositeName', () => {
      return (
        <DataTablePicker
          dataFormId={typeV === 'feetype22' ? 'cust-credit_third_customer_pick' : 'customer-contractAssetChange_NaturalLegalPersonBasicList'}
          pageSize={10}
          title = '请选择收付对象'
          contextPath="cust"
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              oppositeName: row.custName, // 收付对象
              oppositeId: row.id,
              oppositeBank: row.openingBank, // 对方银行
              oppositeBankAccount: row.accountName, // 对方账户名称
              oppositeBankAccountNo: row.bankAccountNo, // 对方账号
              oppositeProvince: row.province, //对方省份
              oppositeCity: row.city, //对方城市
              oppositeBankType: row.bankType, //对方银行类型
              oppositeBankNo:row.interbankNumber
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
                  oppositeName: row.custName, // 收付对象
                  oppositeId: row.id,
                  oppositeBank: row.openingBank, // 对方银行
                  oppositeBankAccount: row.accountName, // 对方账户名称
                  oppositeBankAccountNo: row.bankAccountNo, // 对方账号
                  oppositeProvince: row.province, //对方省份
                  oppositeCity: row.city, //对方城市
                  oppositeBankType: row.bankType, //对方银行类型
                  oppositeBankNo:row.interbankNumber
                });
              }}
          />
      );
    });
  }
}

const save = () => {
  return new Promise((resolve, reject) => {
    _this.voInfo.saveData(null, {newContractApplyId: props.newContractApplyId}).then(res => {
      resolve && resolve(res);
    }).catch(e => {
      reject && reject(e);
    });
  });
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="assetchange-ContractAssetChangeFundInfo"
      formReady={formReady}
      saveMessageEnable={false}
      contextPath="after"
      params={{newContractApplyId: props.newContractApplyId, capitalScheduleId: props.row.capitalScheduleId}}
    />
  )
}

defineExpose({
  save,
})

</script>
