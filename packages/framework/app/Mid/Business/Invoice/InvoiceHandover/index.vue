<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DataTable} from '@amix/components';
import InvoiceHandoverInfo from "./InvoiceHandoverInfo.vue";
import InvoiceHandoverHistoryList from "./InvoiceHandoverHistoryList.vue";
import {onMounted, reactive} from 'vue';
import {getPermissions} from "@/lib/permissions";

const props = defineProps(["param"])
const state = reactive({
  adSearchTerm: {},
  loading: true
})
const _this = getCurrentInstance().proxy;

const roles = _this.$cache.getUser().roles;
_this.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}
onMounted(() => {
  _this.$rest.get('/invoice/getInitQueryConditions', {},undefined,"mid")
      .then(res => {
        if (res) {
          state.adSearchTerm = {'handoverStatus': {value: res, __opt: "Equal"}}
        }
        state.loading = false;
      })
      .catch(error => {
        // 处理异常
        state.loading = false;

      })
})
const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '提交',
    type: 'primary',
    selectBind: true,
    permissionCode:'B125',
    onClick: submitInvoiceHandover
  }, {
    name: '复核',
    type: 'primary',
    permissionCode:'B127',
    selectBind: true,
    onClick: reviewInvoiceHandover
  }, {
    name: '退回',
    type: 'primary',
    permissionCode:'B128',
    selectBind: true,
    onClick: returnInvoiceHandover
  }, {
    name: '导出',
    permissionCode:'B124',
    onClick: busDownload
  }, {
    name: '导出',
    permissionCode:'B433',
    onClick: finDownload
  }, {
    name: '查看记录',
    type: 'primary',
    onClick: showHistory
  }]);

  if (!roles.map(role=> role.id).includes('R0811')) {
    _this.volist.setColumnTemplate(_this.contractNoFunction.code, _this.contractNoFunction.cb);
  }

  _this.volist.setColFixed([ 'contractNo','lessee'], 'left')

}
const tableRefresh = () => {
  _this.volist && _this.volist.refresh();
}

const submitInvoiceHandover = () => {
  var list = [];
  let handoverStatusFlag = true;
  let invoiceStatusFlag = true;
  const rows = _this.volist.getAllSelectedRows();
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    if (row.handoverStatus !== "NotSubmitted" && row.handoverStatus !== "Returned") {
      handoverStatusFlag = false;
      break;
    }
    if (row.invoiceStatus === 'UnObtained' || row.invoiceStatus === 'PartObtained' || row.invoiceStatus === 'NoObtained'
        || row.invoiceStatus === 'ExemptApproval') {
      invoiceStatusFlag = false;
      break;
    }

    list.push({
      invoiceHandoverId: row.invoiceHandoverId,
      contractNo: row.contractNo,
      lessee: row.lessee,
      feeType: row.feeType,
      invoiceAmt: row.invoiceAmt,
      supplier: row.supplier,
      count: row.count,
      invoiceNo: row.invoiceNo,
      invoiceType: row.invoiceType,
      handoverStatus: row.handoverStatus,
      invoiceStatus: row.invoiceStatus
    });
  }

  if (!handoverStatusFlag){
    _this.$Notify.error({
      message: '仅未交票/已退回合同可提交！'
    });
    return;
  }

  if (!invoiceStatusFlag){
    _this.$Notify.error({
      message: '仅可对已全部取得发票的合同进行操作！'
    });
    return;
  }

  _this.$openModal(<InvoiceHandoverInfo list={JSON.stringify(list)} handoverStatus='Submitting'/>, {
    title: '填写信息',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.updateInvoiceHandover((err, value) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}

const reviewInvoiceHandover = () => {
  var list = [];
  let handoverStatusFlag = true;
  let invoiceStatusFlag = true;
  const rows = _this.volist.getAllSelectedRows();
  for (let index = 0; index < rows.length; index++) {
    const row = rows[index];
    if (row.handoverStatus !== "Submitting") {
      handoverStatusFlag = false;
    }
    if (row.invoiceStatus === 'UnObtained' || row.invoiceStatus === 'PartObtained' || row.invoiceStatus === 'NoObtained'
        || row.invoiceStatus === 'ExemptApproval') {
      invoiceStatusFlag = false;
    }

    list.push({
      invoiceHandoverId: row.invoiceHandoverId,
      contractNo: row.contractNo,
      lessee: row.lessee,
      feeType: row.feeType,
      invoiceAmt: row.invoiceAmt,
      supplier: row.supplier,
      count: row.count,
      invoiceNo: row.invoiceNo,
      invoiceType: row.invoiceType,
      handoverStatus: row.handoverStatus,
      invoiceStatus: row.invoiceStatus
    });
  }

  if (!handoverStatusFlag){
    _this.$Notify.error({
      message: '仅交票中合同可复核！'
    });
    return ;
  }

  if (!invoiceStatusFlag){
    _this.$Notify.error({
      message: '仅可对已全部取得发票的合同进行操作！'
    });
    return;
  }

  _this.$openModal(<InvoiceHandoverInfo list={JSON.stringify(list)} handoverStatus='Submitted'/>, {
    title: '填写信息',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.updateInvoiceHandover((err, value) => {
        if (!err) {
          modal.close();
          _this.volist.refresh();
        } else {
          btn.setLoading(false);
        }
      });
    },
    onCancel: () => {
    }
  });
}

const returnInvoiceHandover = () => {
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length === 0) {
    _this.$Message.error("请选中一条记录！");
  } else {
    var list = [];
    const rows = _this.volist.getAllSelectedRows();
    for (let index = 0; index < rows.length; index++) {
      const row = rows[index];
      if (row.handoverStatus !== "Submitting" && row.handoverStatus !== "Submitted") {
        return _this.$Notify.error({
          message: '仅交票中/已交票合同可退回！'
        });
      }

      list.push({
        invoiceHandoverId: row.invoiceHandoverId,
        contractNo: row.contractNo,
        lessee: row.lessee,
        feeType: row.feeType,
        invoiceAmt: row.invoiceAmt,
        supplier: row.supplier,
        count: row.count,
        invoiceNo: row.invoiceNo,
        invoiceType: row.invoiceType,
        handoverStatus: row.handoverStatus,
        invoiceStatus: row.invoiceStatus
      });
    }
    _this.$openModal(<InvoiceHandoverInfo list={JSON.stringify(list)} handoverStatus='Returned'/>, {
      title: '填写信息',
      defaultButton: true,
      onOk: (modal, component, btn) => {
        component.updateInvoiceHandover((err, value) => {
          if (!err) {
            modal.close();
            _this.volist.refresh();
          } else {
            btn.setLoading(false);
          }
        });
      },
      onCancel: () => {
      }
    });
  }
}

const busDownload = () => {
  _this.volist.exportExcel(true, '发票交接登记表_' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
}

const finDownload = () => {
  const params = {};
  const searchValues = _this.volist.getSearchValues();
  if (searchValues.type === 'ad') {
    const values = searchValues.values
    if (values.bizContractNo !== undefined) {
      params.bizContractNo = values.bizContractNo.value
    }
    if (values.lessee !== undefined) {
      params.lessee = values.lessee.value
    }
    if (values.supplier !== undefined) {
      params.supplier = values.supplier.value
    }
    if (values.handoverStatus !== undefined) {
      params.handoverStatusList = values.handoverStatus.value
    }
    if (values.submitDate !== undefined) {
      params.beginSubmitDate = values.submitDate.value[0]
    }
    if (values.submitDate !== undefined) {
      params.endSubmitDate = values.submitDate.value[1]
    }
    if (values.reviewDate !== undefined) {
      params.beginReviewDate = values.reviewDate.value[0]
    }
    if (values.reviewDate !== undefined) {
      params.endReviewDate = values.reviewDate.value[1]
    }
    if (values.reviewDate !== undefined) {
      params.endReviewDate = values.reviewDate.value[1]
    }
    if (values.invoiceNo !== undefined) {
      params.invoiceNo = values.invoiceNo.value
    }
  } else if (searchValues.type === 'quick') {
    const values = searchValues.values
    if (values !== null && values !== '') {
      params.bizContractNo = values
    }
  }

  _this.$rest.download('/invoice/handoverExport', 'post', {
    mapDataString: JSON.stringify(params)
  },undefined, 'default', 'mid');
}

const showHistory = () => {
  const rows = _this.volist.getAllSelectedRows();
  if (rows.length != 1) {
    _this.$Message.error('请至少选中一条记录')
  } else {
    const invoiceHandoverId = rows[0].invoiceHandoverId;
    _this.$openModal(<InvoiceHandoverHistoryList invoiceHandoverId={invoiceHandoverId}/>, {
      title: '交接记录',
      defaultButton: false,
      invoiceHandoverId: invoiceHandoverId,
    });
  }
}

const clickContractNo = (record) => {
  _this.$rest.get("/contract/verifyContractStage", {
        contractId: record.contractId
      },undefined,"after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projanageId: data.projanageId,
          projNo: data.projNo,
          custName: data.custName,
          contractNo: data.contractNo,
          custId: data.custId,
        });
      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}

const render = () => {
  if (state.loading) {
    return null;
  }
  return <DataTable
      dataFormId="invoice-InvoiceHandoverList"
      formReady={formReady}
      contextPath="mid"
      adSearchTerm={state.adSearchTerm}
      openAdSearch={true}
      autoScroll={true}
      pageSize={20}
      selectionType="multiple"
      majorKey={'invoiceHandoverId'}
      operationFunction={_this.LinkedTemplate}
      operationObject={_this.operationObject}
      enableTotal
  />;
}

</script>
<style lang='less'>

</style>
