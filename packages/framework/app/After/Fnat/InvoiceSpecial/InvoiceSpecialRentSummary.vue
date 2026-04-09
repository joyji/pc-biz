<template>
  <component :is="render"></component>
</template>

<script setup lang="jsx">
import { reactive } from "vue";

const props = defineProps(["contractId", "detailId", "applyId", "pmId"]);

const _this = getCurrentInstance().proxy;

const state = reactive({
  detailId: props.detailId || ""
});

const infoFormReady = (voinfo) => {
  _this.voinfo = voinfo;

  // 获取发票种类码值
  _this.invoiceCategoryDictItems = JSON.parse(
    JSON.stringify(_this.voinfo.getDictItems('invoiceCategory'))
  );

  // 重设款项名称码值
  _this.scheduleNameDictItems = JSON.parse(
    JSON.stringify(_this.voinfo.getDictItems('scheduleName'))
  );
  _this.voinfo.setItemDict('scheduleName', () => {
    return _this.scheduleNameDictItems.filter((item) =>
      ['Rent', 'RentCapital', 'RentInterest'].contains(item.code)
    );
  });

  // 对开票对象重设码值
  // _this.$rest.post(`/fnat/invoiceSpecial/getCustByCurrentUser`, { userId: props.pmId }, null, 'after').then((value) => {
  //   if (value && value.code === '00000000') {
  //     state.invoiceCustOption = value.data.map((item) => {
  //       return {
  //         code: item.id,
  //         name: item.custName
  //       };
  //     });
  //     _this.voinfo.setItemDict('invoiceCustSelect', () => state.invoiceCustOption);
  //   } else {
  //     _this.$Message.error(value.message);
  //   }
  // }).catch((error) => {
  //   _this.$Message.error(error.message);
  // });

  _this.voinfo.setItemOnChange('invoiceCustId', (value) => invoiceCustOnChange(value));

  _this.voinfo.setItemOnChange('invoiceType', (value) => invoiceTypeOnChange(value));
};

const infoDataReady = (voinfo) => {
  _this.voinfo = voinfo;
  _this.voinfo.setValue("contractId", props.contractId);
  _this.voinfo.setValue("applyId", props.applyId);

  invoiceTypeOnChange(_this.voinfo.getValue('invoiceType'), false);

  _this.voinfo.setItemSuffix('invoiceCustName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-CustomerInfo"
        contextPath="cust"
        pageSize={5}
        title={'请选择客户'}
        onOk={(e, row) => {
          row && _this.voinfo.setData({
            invoiceCustId: row.id,
            invoiceCustName: row.custName
          });
        }}
      />
    );
  })
};

/** 开票对象时间监听器 */
const invoiceCustOnChange = (value) => {
  if (value) {
    _this.$openLoading("...",2001,{maxHeight:'unset',height: '85vh'});
    _this.$rest.post(`/fnat/invoiceSpecial/getInvoiceByCust`, { custId: value }, null, 'after').then((values) => {
      if (values && values.code === '00000000') {
        _this.voinfo.setValue("taxQualification", values.data?.taxQualification);
        _this.voinfo.setValue("taxNo", values.data?.taxNo);
        _this.voinfo.setValue("invoiceAddress", values.data?.invoiceAddress);
        _this.voinfo.setValue("invoiceTelephone", values.data?.invoiceTelephone);
        _this.voinfo.setValue("invoiceBank", values.data?.openingBank);
        _this.voinfo.setValue("invoiceAccount", values.data?.bankAccountNo);
      } else {
        _this.$Message.error(values.msg);
      }
      _this.$closeLoading()
    }).catch((error) => {
      _this.$Message.error(error.message);
      _this.$closeLoading()
    });
  }
}
/** 开票类型事件监听 */
const invoiceTypeOnChange = (value, isInit = true) => {
  if (value === 'invoice') {
    _this.voinfo.setItemDict('invoiceCategory', () => {
      return _this.invoiceCategoryDictItems.filter((item) =>
        ['invoicetype1', 'invoicetype2', 'invoicetype7', 'invoicetype9', 'invoicetype10'].contains(item.code)
      );
    });
  } else {
    _this.voinfo.setItemDict('invoiceCategory', () => {
      return _this.invoiceCategoryDictItems.filter((item) =>
        ['invoicetype5', 'invoicetype8'].contains(item.code)
      );
    });
  }
  if (isInit) {
    _this.voinfo.setValue('invoiceCategory', null);
  }
}

const saveData = () => {
  return _this.voinfo.saveData();
}

const render = () => {
  return (
    <div>
      <DetailInfo
        dataFormId="fnat-InvoiceSpeciaRentTobeInfo"
        formReady={infoFormReady}
        dataReady={infoDataReady}
        params={{
          detailId: state.detailId,
        }}
        reading={props.readOnly}
        contextPath={"after"}
        disabledContainer={true}
        saveMessageEnable={false}
      />
    </div>
  );
};
defineExpose({
  saveData
});
</script>
