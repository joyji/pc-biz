<template>
  <component :is='_renderReceiptPaymentSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components";
import {onUnmounted} from "vue";// 引入



const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy

let insThis = {};

insThis.projManageId  = props.param.projManageId 
insThis.id  = props.param.id 
insThis.bizType  = props.param.bizType 
const state = reactive({
    readOnly:props.reading
})

insThis.roId = props.id;

// 清理
onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
});

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo;
  insThis.voInfo.setItemOnChange('directionOfPayment', (value) => directionOfPaymentOnchange(value));
  directionOfPaymentOnchange(insThis.voInfo.getValue('directionOfPayment'));

  // 金额: 若款项为设备款、留购价款、资产余值、承租人保证金抵扣末期租金、第三方保证金抵扣末期租金，则该字段不可编辑
  // feetype10 设备款 | feetype4 	留购价 | 资产余值 | feetype16 承租人保证金抵扣末期租金 |  feetype18 第三方保证金抵扣末期租金
  const feeType = insThis.voInfo.getValue('feeType');

  // 直租业务
  const directArr = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'];

  if (feeType === 'feetype10') {
    insThis.voInfo.setItemOnChange('payeeId', (value) => payeeOnchange(value, directArr));
    payeeOnchange(insThis.voInfo.getValue('payeeId'), directArr);

    insThis.voInfo.setValueReadonly('isBehalf',true);
  } else {
    insThis.voInfo.setValueReadonly('isBehalf',false);
  }

  if('feetype4'==feeType
    ||'feetype16'==feeType
    ||'feetype18'==feeType
  ){
    insThis.voInfo.setValueReadonly('amount',true);
  }
  //若款项为设备款 直租 不可修改
  if('feetype10'==feeType&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(props.param.bizType)){
    insThis.voInfo.setItemSuffix('clientAccountName', () => {
      return (
          <DataTablePicker
              dataFormId={'cust-credit_all_customer_bank_pick'}
              pageSize={10}
              title = '请选择收付款人账户'
              params={{custId:insThis.voInfo.getValue('payeeId')}}
              contextPath="cust"
              onOk={(e, row) => {
                row && insThis.voInfo.setData({
                  clientAccountName: row.accountName,
                  clientAccount: row.bankAccountNo,
                  clientBank: row.openingBank,
                  clientBankNo: row.interbankNumber,
                  clientAccountProvinces: row.province,
                  clientAccountCity: row.city,
                  bankType: row.bankType,
                  // isBehalf: 'Y'
                });
              }}
          />
      );
    });

  }else{
    insThis.voInfo.setItemSuffix('payee', () => {
      return (
        <DataTablePicker
          dataFormId={props.param.feeType==='feetype22'?'cust-credit_third_customer_pick':'cust-credit_all_customer_pick'}
          pageSize={10}
          title = '请选择收付款人'
          contextPath="cust"
          onOk={(e, row) => {
            row && insThis.voInfo.setData({
              payee: row.custName,
              payeeId: row.id,
              clientAccountName: row.accountName,
              clientAccount: row.bankAccountNo,
              clientBank: row.openingBank,
              clientBankNo: row.interbankNumber,
              clientAccountProvinces: row.province,
              clientAccountCity: row.city,
              bankType: row.bankType,
              // isBehalf: 'Y'
            });
          }}
        />
      );
    });

    insThis.voInfo.setItemSuffix('clientAccountName', () => {
      return (
          <DataTablePicker
              dataFormId={props.param.feeType==='feetype22'?'cust-credit_third_customer_bank_pick':'cust-credit_all_customer_bank_pick'}
              pageSize={10}
              params={{custId:insThis.voInfo.getValue('payeeId')}}
              title = '请选择收付款人账户'
              contextPath="cust"
              onOk={(e, row) => {
                row && insThis.voInfo.setData({
                  clientAccountName: row.accountName,
                  clientAccount: row.bankAccountNo,
                  clientBank: row.openingBank,
                  clientBankNo: row.interbankNumber,
                  clientAccountProvinces: row.province,
                  clientAccountCity: row.city,
                  bankType: row.bankType,
                  // isBehalf: 'Y'
                });
              }}
          />
      );
    });

    // insThis.voInfo.setItemSuffix('clientBank', () => {
    //   return (
    //       <DataTablePicker
    //           dataFormId="common-bankLine"
    //           pageSize={10}
    //           dataReady={dataReady1}
    //           contextPath='config'
    //           title = '请选择开户行信息'
    //           onOk={(e, row) => {
    //             row && insThis.voInfo.setData({
    //               clientBank:row.whlnam,//开户行
    //               clientBankNo:row.brdnbr,//联行号
    //               clientAccountProvinces:row.pvccod,//省
    //               clientAccountCity:row.ctycod//市
    //             });
    //           }}
    //       />
    //   );
    // });
  }

  //省份
  insThis.pvccodDictItems = insThis.voInfo.getDictItems('clientAccountProvinces')
  const pvccodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 2)
  insThis.voInfo.setItemDict('clientAccountProvinces', pvccodDictItems1)

  //城市
  insThis.ctycodDictItems = insThis.voInfo.getDictItems('clientAccountCity')
  const ctycodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
  insThis.voInfo.setItemDict('clientAccountCity', ctycodDictItems1)

  insThis.voInfo.setItemTemplate('schedulePaymentDates',(text)=>{
    return <DatePicker value = {text} disabledDate={disabledDate} disabled ={state.readOnly}/>
  })
}

const directionOfPaymentOnchange = (value) => {
  if (value === 'pay_type.1') {
    insThis.voInfo.setItemRequired('payee',true);
  } else {
    insThis.voInfo.setItemRequired('payee',false);
  }
}

const payeeOnchange = (value, directArr) => {
  if (value) {
    const bizType = insThis.voInfo.getValue('bizType');

    if (directArr.includes(bizType)) {
      const supplierId = insThis.voInfo.getValue('supplierId');

      if (value === supplierId) {
        insThis.voInfo.setValue('isBehalf', 'N');
      } else {
        insThis.voInfo.setValue('isBehalf', 'Y');
      }
    }
    else {
      const lesseeId = insThis.voInfo.getValue('lesseeId');

      if (value === lesseeId) {
        insThis.voInfo.setValue('isBehalf', 'N');
      } else {
        insThis.voInfo.setValue('isBehalf', 'Y');
      }
    }

  }
};

const disabledDate = (current) => {
  return current && current <dayjs().endOf("day").subtract(1, "day");
};

const dataReady1 =(voList)=>{
  insThis.voList = voList
  insThis.voList.getData().forEach(element => {
    element.pvccod = element.pvccod +'0000'
  });
  //省份
  insThis.pvccodDictItems = insThis.voList.getColumnDict('pvccod')
  const pvccodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 2)
  insThis.voList.setColumnDict('pvccod', pvccodDictItems1)
  //城市
  insThis.ctycodDictItems = insThis.voList.getColumnDict('ctycod')
  const ctycodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 4 || item.code != '110000' || item.code != '120000' || item.code != '310000' || item.code != '500000')
  insThis.voList.setColumnDict('ctycod', ctycodDictItems1)
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo
}

const saveReceiptPaymentSingle = (cb) => {
  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
    }
    cb(err, values)
  })
}

const _renderReceiptPaymentSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-ReceiptPaymentSingle"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: insThis.id}}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveReceiptPaymentSingle
})
</script>
<style lang='less'>

</style>
