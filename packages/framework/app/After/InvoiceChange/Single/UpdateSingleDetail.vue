<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>


import { DetailInfo } from "@amix/components";
let _this = getCurrentInstance().proxy;
// const props = defineProps(["params"]);

const props = defineProps({
  contractNo: String,
  row: Object,
  result: Object,
  getInfoData: Function,
  pmId: String
});

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  const userId = props.pmId;
  if (!props.readOnly) {
    _this.voInfo.setItemSuffix('invoiceCustName', () => {
      return (
        <DataTablePicker
          dataFormId="customer-selectCustList"
          contextPath="cust"
          params={{ userId: userId }}
          pageSize={5}
          title={'请选择客户'}
          onOk={(e, row) => {
            _this.voInfo.setData({
              invoiceCustId: row.custId,
              invoiceCustName: row.custName,
              taxNo: row.taxNo || "暂无",
              invoiceAddress: row.invoiceAddress || "暂无",
              invoiceTelephone: row.invoiceTelephone || "暂无",
              invoiceAccount: row.custName || "暂无",
              invoiceBank: row.openingBank || "暂无"
            });
          }}
        />
      );
    })
  }
  // //发票种类
  // let invoiceCategoryDictItems = JSON.parse(
  //     JSON.stringify(_this.voInfo.getDictItems('invoiceCategory'))
  // );
  // _this.voInfo.setItemDict('invoiceCategory', () => {
  //   return invoiceCategoryDictItems.filter((item => ['invoicetype5', 'invoicetype8', 'invoicetype10', 'invoicetype9'].contains(item.code)))
  // })
  //开票内容
  const invoiceContentSelect = props.result.content;
  let options = []
  if (invoiceContentSelect === 'null' || invoiceContentSelect === undefined || invoiceContentSelect === null) {
    _this.voInfo.setItemDict('invoiceContent', null)
  } else {
    options = Object.keys(JSON.parse(invoiceContentSelect)).map(item => {
      return { code: item, name: JSON.parse(invoiceContentSelect)[item] }
    })
    _this.voInfo.setItemDict('invoiceContent', options)
  }
  //开票备注
  const invoiceRemarkSelect = props.result.remark;
  let options2 = []
  if (invoiceRemarkSelect === 'null' || invoiceRemarkSelect === null || invoiceRemarkSelect === undefined) {
    _this.voInfo.setItemDict('invoiceRemark', null)
  } else {
    options2 = Object.keys(JSON.parse(invoiceRemarkSelect)).map(item => {
      return { code: item, name: JSON.parse(invoiceRemarkSelect)[item] }
    })
    _this.voInfo.setItemDict('invoiceRemark', options2)

  }
  //
  const infoData = props.getInfoData();
  const bizForm = infoData.bizForm;
  const rentInvoiceType = infoData.rentInvoiceType;
  const data = _this.voInfo.getData()
  let invoiceCategoryDictItems = JSON.parse(
    JSON.stringify(_this.voInfo.getDictItems('invoiceCategory'))
  );
  //   let invoiceContentDictItems = JSON.parse(
  //       JSON.stringify(_this.voInfo.getDictItems('invoiceContent'))
  //   );
  //   let invoiceRemarkDictItems = JSON.parse(
  //       JSON.stringify(_this.voInfo.getDictItems('invoiceRemark'))
  //   );
  if (bizForm === 'BackLease') {
    //首付款
    if (data.fundType === 'feetype5') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype8'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.1'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //租前息
    if (data.fundType === 'feetype9') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.2'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //承租人保证金
    if (data.fundType === 'feetype2') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype8'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.3'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //第三方保证金
    if (data.fundType === 'feetype20') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype8'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.3'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //手续费
    if (data.fundType === 'feetype1') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.4'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //承租人咨询服务费
    if (data.fundType === 'feetype3') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.5'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //第三方咨询服务费
    if (data.fundType === 'feetype24') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.5'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //销售服务费
    if (data.fundType === 'feetype26') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.15', 'InvoiceContent.16'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     ['InvoiceDesc.1', 'InvoiceDesc.2'].contains(item.code)
      //   );
      // })
    }
    //供应商贴息
    if (data.fundType === 'feetype25') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
            ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.11', 'InvoiceContent.12', 'InvoiceContent.13'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     ['InvoiceDesc.1', 'InvoiceDesc.2'].contains(item.code)
      //   );
      // })
    }
    //保险费收入
    if (data.fundType === 'feetype21') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.6'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //其他收入
    if (data.fundType === 'feetype8') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.7'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //本金
    if (data.fundType === 'RentCapital') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype8'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.17', 'InvoiceContent.8'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //利息
    if (data.fundType === 'RentInterest') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.18', 'InvoiceContent.8'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //留购价款
    if (data.fundType === 'feetype4') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.9'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //罚息
    if (data.fundType === 'Penalty') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.10'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
  } else if (bizForm === 'DirectLease') {
    //TOOD逻辑待补充
    //直租-发票分期开具，按每期租金开票
    //首付款
    if (data.fundType === 'feetype5') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.1'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //租前息
    if (data.fundType === 'feetype9') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.2'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //承租人保证金
    if (data.fundType === 'feetype2') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype8'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.3'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //第三方保证金
    if (data.fundType === 'feetype20') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype8'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.3'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //手续费
    if (data.fundType === 'feetype1') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.4'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //承租人咨询费
    if (data.fundType === 'feetype3') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.5'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //利息
    if (data.fundType === 'RentInterest') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
            ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.18', 'InvoiceContent.8'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //第三方咨询费
    if (data.fundType === 'feetype24') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.5'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //供应商贴息
    if (data.fundType === 'feetype25') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.11', 'InvoiceContent.12', 'InvoiceContent.13'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     ['InvoiceDesc.1', 'InvoiceDesc.2'].contains(item.code)
      //   );
      // })
    }
    //销售服务费
    if (data.fundType === 'feetype26') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
            ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.15', 'InvoiceContent.16'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     ['InvoiceDesc.1', 'InvoiceDesc.2'].contains(item.code)
      //   );
      // })
    }
    //保险费收入
    if (data.fundType === 'feetype21') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.6'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //其他收入InvoiceContent.7
    if (data.fundType === 'feetype8') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.7'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //租金
    if (data.fundType === 'Rent') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.8'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     ['', 'InvoiceDesc.3'].contains(item.code)
      //   );
      // })
    }
    //本金
    if (data.fundType === 'RentCapital') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
            ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
    }
    //留购价款
    if (data.fundType === 'feetype4') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.9'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
    //罚息
    if (data.fundType === 'Penalty') {
      _this.voInfo.setItemDict('invoiceCategory', () => {
        return invoiceCategoryDictItems.filter((item) =>
          ['invoicetype9','invoicetype10','invoicetype7','invoicetype1','invoicetype2'].contains(item.code)
        );
      })
      // _this.voInfo.setItemDict('invoiceContent', () => {
      //   return invoiceContentDictItems.filter((item) =>
      //     ['InvoiceContent.10'].contains(item.code)
      //   );
      // })
      // _this.voInfo.setItemDict('invoiceRemark', () => {
      //   return invoiceRemarkDictItems.filter((item) =>
      //     [''].contains(item.code)
      //   );
      // })
    }
  }
  // //直租-本金一次性开发票，利息分次开发票
  // if (rentInvoiceType==='Disposable'){
  //
  // }
  // //直租-发票分期开具，本金、利息分开开票
  // if (rentInvoiceType==='InterestInvoice'){
  //
  // }

}
const formReady = async (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemOnChange('invoiceCategory', value => selectRentInvoiceType(value));
}

const selectRentInvoiceType=(value)=>{
  const beforeData=props.row
  if (beforeData.invoiceCategory==='invoicetype9') {
    if (value==='invoicetype2'||value==='invoicetype7'){
      _this.$Message.warn("变更前开票种类为'数电票普通发票'，不能变更为'增值税普通发票'或'增值税电子发票'");
    }
  }
}

const getData = () => {
  return _this.voInfo.getData()
}

const saveInfo = () => {
  return _this.voInfo.saveData();
}

const render = () => {
  return (
    <DetailInfo
      dataFormId="invoicechange-InvoiceInfoInvoiceSingle_update"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={10}
      params={{ id: props.row.id }}
      disabledContainer={true}
    />
  );
};
defineExpose({
  // 暴露方法供父组件调用
  getData,
  saveInfo
})
</script>
