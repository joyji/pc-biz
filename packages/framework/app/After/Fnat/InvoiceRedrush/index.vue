<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import InvoiceRedrushInfo from "./InvoiceRedrushInfo.vue";
import {truncateString} from '@/utils/functions'
let _this  = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const styleObj = {width: '220px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'no-wrap'};

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "作废",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      permissionCode: "B296",
      onClick: pushInvalidate,
    },
    {
      name: "红冲",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      permissionCode: "B297",
      onClick: pushRedrush,
    },
    {
      name: "修改",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      permissionCode: "B298",
      onClick: editRedrush,
    },
    {
      name: "退回",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      permissionCode: "B299",
      onClick: returnRedrush,
    },
    {
      name: "导出Excel",
      type: "secondary",
      icon: "gy-export",
      permissionCode: "B300",
      onClick: exportExcel,
    },
  ]);

};

const dataReady = () => {
  _this.voList.setColumnWidth(['bizForm', 'isReopen'], '100px');
  _this.voList.setColumnWidth(['seqNo'], '50px');

  _this.voList.setColumnWidth(['reason', 'reviewOpinion'], '220px');
  _this.voList.setColumnTemplate('reason',(value, record, i, e)=>{
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if(!value){
      return null;
    }
    return (
      <Tooltip title={value}>
        <div style={style}>{value}</div>
      </Tooltip>
    )
  })
  _this.voList.setColumnTemplate('reviewOpinion',(value, record, i, e)=>{
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    if(!value){
      return null;
    }
    return (
      <Tooltip title={value}>
        <div style={style}>{value}</div>
      </Tooltip>
    )
  })
}
/** 是否当月 */
const isSameMonth = (inDate) => {
  const nowDate = new Date();
  const thisDate = new Date(inDate);
  return (
    nowDate.getFullYear() === thisDate.getFullYear() &&
    nowDate.getMonth() === thisDate.getMonth()
  );
};
/** 作废 */
const pushInvalidate = () => {
  const row = _this.voList.getSelectedRow();
  if (row.status !== "PendingView") {
    _this.$Message.error("请选择状态为待审核的数据！");
    return;
  }
  // 发票种类为“电子收据”、“收据”、当月开具的“增值税普通发票”和“增值税专用发票”
  if (row.invoiceCategory === "invoicetype8"
    || row.invoiceCategory === "invoicetype5"
    || (isSameMonth(row.invoiceTime) && (row.invoiceCategory === "invoicetype1" || row.invoiceCategory === "invoicetype2"))) {
    _this.$rest.post(`/fnat/invoiceTask/pushInvalidate`, { redrushId: row.redrushId }, null, 'after').then((value) => {
      if (value && value.code === "00000000") {
        _this.$Message.success("作废成功！");
      } else {
        _this.$Message.error(value.msg || "作废失败！");
      }
      tableRefresh();
    }).catch((error) => {
      _this.$Message.error(error.message || "作废失败！");
    });
  } else {
    _this.$Message.error("请选择发票种类为“电子收据”、“收据”、当月开具的“增值税普通发票”和“增值税专用发票”的数据！");
    return;
  }

};
/** 红冲 */
const pushRedrush = () => {
  const row = _this.voList.getSelectedRow();
  if (row.status !== "PendingView") {
    _this.$Message.error("请选择状态为待审核的数据！");
    return;
  }
  // 发票种类为“增值税电子发票”、“数电票专用发票”、“数电票普通发票”
  if (row.invoiceCategory === "invoicetype7"
    || row.invoiceCategory === "invoicetype9"
    || row.invoiceCategory === "invoicetype10"
    || (!isSameMonth(row.invoiceTime) && (row.invoiceCategory === "invoicetype1" || row.invoiceCategory === "invoicetype2"))) {
    _this.$rest.post(`/fnat/invoiceTask/pushRedrush`, { redrushId: row.redrushId }, null, 'after').then((value) => {
      if (value && value.code === "00000000") {
        _this.$Message.success("红冲成功！");
      } else {
        _this.$Message.error(value.msg || "红冲失败！");
      }
      tableRefresh();
    }).catch((error) => {
      _this.$Message.error(error.message || "红冲失败！");
    });
  } else {
    _this.$Message.error("请选择发票种类为“增值税电子发票”、“数电票专用发票”、“数电票普通发票”、跨月开具的“增值税普通发票”和“增值税专用发票”的数据！");
    return;
  }
};
/** 修改 */
const editRedrush = () => {
  const row = _this.voList.getSelectedRow();
  // if (row.status !== "PendingView") {
  //   _this.$Message.error("请选择状态为待审核的数据！");
  //   return;
  // }
  _this.$openModal(<InvoiceRedrushInfo redrushId={row.redrushId} />, {
    title: "修改复核意见",
    defaultButton: true,
    onOk: (modal, component, btn) => {
      component.saveData().then((result) => {
        if (result) {
          _this.$Message.success("修改复核意见成功！");
          modal.close();
          tableRefresh();
        } else {
          _this.$Message.error(value.msg || "修改复核意见失败！");
          btn.setLoading(false);
        }
      }).catch((error) => {
        _this.$Message.error(error.message || "修改复核意见失败！");
        btn.setLoading(false);
      });
    },
  });
};
/** 退回 */
const returnRedrush = () => {
  const row = _this.voList.getSelectedRow();
  if (row.status !== "PendingView") {
    _this.$Message.error("请选择状态为待审核的数据！");
    return;
  }
  _this.$rest.post(`/fnat/invoiceTask/returnRedrush`, { redrushId: row.redrushId }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("退回成功！");
    } else {
      _this.$Message.error(value.msg || "退回失败！");
    }
    tableRefresh();
  }).catch((error) => {
    _this.$Message.error(error.message || "退回失败！");
  });
};

/** 导出Excel */
const exportExcel = () => {
  _this.voList.exportExcel(true, "红冲作废复核.xlsx");
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const _render = () => {
  return (
    <DataTable
      dataFormId="fnat-InvoiceRedrushList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      params={{}}
      autoScroll={true}
      showToolTip={false}
    />
  );
};
</script>
