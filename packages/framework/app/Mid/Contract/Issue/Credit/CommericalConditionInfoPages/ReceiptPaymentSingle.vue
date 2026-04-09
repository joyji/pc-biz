<template>
  <component :is='_renderReceiptPaymentSingle'></component>
</template>

<script lang="jsx" setup>
import { DetailInfo } from "@amix/components"

import {onUnmounted} from "vue";


const props = defineProps(["param", "reading"])
let _this  = getCurrentInstance().proxy;
let insThis = {}
insThis.projManageId = props.param.projManageId
insThis.id = props.param.id
insThis.versionId = props.param.versionId
const state = reactive({
    readOnly: props.reading,
    payeeId: null
})

insThis.roId = props.id

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
  insThis.voInfo = voInfo;
  // insThis.oldPay = insThis.voInfo.getValue("payee")
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  insThis.voInfo.setItemOnChange('directionOfPayment', (value) => directionOfPaymentOnchange(value));
  directionOfPaymentOnchange(insThis.voInfo.getValue('directionOfPayment'));

  // 直租业务
  const directArr = ['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'];

  const feeType = insThis.voInfo.getValue('capitalScheduleType');
  if (feeType === 'feetype10') {

    insThis.voInfo.setItemOnChange('payeeId', (value) => payeeOnchange(value, directArr));
    payeeOnchange(insThis.voInfo.getValue('payeeId'), directArr);

    insThis.voInfo.setValueReadonly('isBehalf',true);
  }
  else {
    insThis.voInfo.setValueReadonly('isBehalf',false);
  }

  // 金额: 若款项为设备款、留购价款、资产余值、承租人保证金抵扣末期租金、第三方保证金抵扣末期租金，则该字段不可编辑
  // feetype10 设备款 | feetype4 	留购价 | 资产余值 | feetype16 承租人保证金抵扣末期租金 |  feetype18 第三方保证金抵扣末期租金
  if(feeType==='feetype10'
    ||feeType==='feetype4'
    ||feeType==='feetype16'
    ||feeType==='feetype18'
  ){
    insThis.voInfo.setValueReadonly('amount',true);
  }
  // 若款项为设备款 直租 不可修改
  if(feeType === 'feetype10' && directArr.includes(props.param.param.bizType)){
    insThis.voInfo.setItemSuffix('clientAccount', () => {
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
                  oppositeBankNo: row.interbankNumber,
                  clientAccountProvinces: row.province,
                  clientAccountCity: row.city,
                  bankType: row.bankType,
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
            // if(row && (row.custName !== insThis.oldPay)){
            //   insThis.voInfo.setData({isBehalf:'Y'});
            // }
            row && insThis.voInfo.setData({
              payee: row.custName,
              payeeId: row.id,
              clientAccountName: row.accountName,
              clientAccount: row.bankAccountNo,
              clientBank: row.openingBank,
              oppositeBankNo: row.interbankNumber,
              clientAccountProvinces: row.province,
              clientAccountCity: row.city,
              bankType: row.bankType,
            });
          }}
        />
      );
    });
    insThis.voInfo.setItemSuffix('clientAccount', () => {
      return (
          <DataTablePicker
              dataFormId={props.param.feeType==='feetype22'?'cust-credit_third_customer_bank_pick':'cust-credit_all_customer_bank_pick'}
              pageSize={10}
              params={{custId: insThis.voInfo.getValue("payeeId")}}
              title = '请选择对方账户名'
              contextPath = 'cust'
              onOk={(e, row) => {
                // if(row && ( insThis.voInfo.getValue("payee") !== insThis.oldPay)){
                //   insThis.voInfo.setData({isBehalf:'Y'});
                // }
                row && insThis.voInfo.setData({
                  clientAccountName: row.accountName,
                  clientAccount: row.bankAccountNo,
                  clientBank: row.openingBank,
                  oppositeBankNo: row.interbankNumber,
                  clientAccountProvinces: row.province,
                  clientAccountCity: row.city,
                  bankType: row.bankType,
                });
              }}
          />
      );
    });
  }

  // 省份
  insThis.pvccodDictItems = insThis.voInfo.getDictItems('clientAccountProvinces')
  const pvccodDictItems1 = insThis.pvccodDictItems.filter(item => item.sortCode.length == 2)
  insThis.voInfo.setItemDict('clientAccountProvinces', pvccodDictItems1)

  // 城市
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
      const supplierCustId = insThis.voInfo.getValue('supplierCustId');

      if (value === supplierCustId) {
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
            dataFormId="contractissue-ReceiptPaymentSingle"
            formReady={formReady}
            contextPath="mid"
            dataReady={dataReady}
            params={{ id: insThis.id, versionId: insThis.versionId }}
        />
    )
}
defineExpose({
  // 暴露方法供父组件调用
  saveReceiptPaymentSingle
})
</script>
<style lang='less'></style>