<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import ManualAudit from './ManualAudit';
import OperateRecords from './OperateRecords';
import ReceiptDetail from './ReceiptDetail';
import { utils } from '@amix/tools';

const props = defineProps([]);

const _this = getCurrentInstance().proxy;

const { formatDate } = utils;

const state = reactive({
  requestData: false
});
const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '人工查账',
    type: 'primary',
    permissionCode: 'B199',
    icon: 'Icon-Form-Add-Nomal',
    onClick: add,
    selectBind: true,
  }, {
    name: '导出',
    permissionCode: 'B200',
    icon: 'Icon-Btn-Download-4',
    onClick: exportExcel,
  }, {
    name: '查询到账明细',
    selectBind: true,
    permissionCode: 'B201',
    onClick: queryDetail,
  }, {
    name: '查询操作记录',
    selectBind: true,
    permissionCode: 'B202',
    onClick: queryRecords,
  }]);
  _this.volist.setColFixed(['repaymentCustName', 'projNo','contractNo','bizForm','seqNo'], "left");
}


// 新增人工查账
const add = () => {
  const param = _this.volist.getSelectedRow();
  if (!param) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<ManualAudit param={param} />, {
    defaultButton: true,
    title: '人工查账',
    width: '50%',
    refresh: tableRefresh,
    onOk: (modal, component, btn) => {
      component.save().then(data => {
        tableRefresh();
        modal.close();
      }).catch(e => {
        btn.setLoading(false);
      });
    },
    onCancel: (a, b) => {
    }
  });
}

/**
 * 导出Excel
 */
const exportExcel = () => {

  const dateStr = formatDate(new Date(), 'yyyy-MM-dd hh:mm:ss');
  const date = new Date();
  const year = date.getFullYear();
  const month = ("0" + (date.getMonth() + 1)).slice(-2);
  const day = ("0" + date.getDate()).slice(-2);
  const dateString = year + "-" + month + "-" + day;

  _this.volist.exportExcel(true, `人工查账导出${dateStr}` + '.xlsx');
  _this.$rest.get('/manualaccount/ExportExcelSignal', {}, null, 'after').then((data) => {
    console.log(data);
  }).catch(error => {
    _this.$Message.info(error.message);
  });
}

// 查询到账明细 弹窗框名称
const queryDetail = () => {
  const param = _this.volist.getSelectedRow();
  if (!param) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<ReceiptDetail param={param} />, {
    param,
    defaultButton: false,
    title: '查询到账明细',
    width: '50%',
  });
}

// 查询操作记录
const queryRecords = () => {
  const param = _this.volist.getSelectedRow();
  if (!param) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<OperateRecords param={param} />, {
    param,
    defaultButton: false,
    title: '操作记录',
    width: '50%',
  });
}

const tableRefresh = () => {
  _this.volist.refresh();
}

const doSearch = (values,callback) => {
  state.requestData = true;
  callback();
}
const render = () => {
  return <div>
    <DataTable
      dataFormId="manualcheckaccounts-ManualCheckAccountsList"
      pageSize={20} 
      formReady={formReady}
      contextPath="after"
      doSearch={doSearch}
      requestData={state.requestData}
      autoScroll={true}
    />
  </div>;
}
</script>
