<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import InvoiceTaskOperationInfo from "./InvoiceTaskOperationInfo.vue";
import InvoiceTaskContentEditInfo from "./InvoiceTaskContentEditInfo.vue";
import InvoiceTaskRemarkEditInfo from "./InvoiceTaskRemarkEditInfo.vue";
import InvoiceInformationList from "./InvoiceInformationList.vue";
import { Tooltip } from "ant-design-vue";
let _this = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: "发起开票",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      permissionCode: "B281",
      onClick: pushInvoiceTask,
    },
    {
      name: "撤销",
      type: "primary",
      icon: "Icon-Btn-Delete2",
      selectBind: true,
      permissionCode: "B282",
      onClick: cancelInvoiceTask,
    },
    {
      name: "恢复",
      type: "primary",
      icon: "gy-back",
      selectBind: true,
      permissionCode: "B283",
      onClick: recoverInvoiceTask,
    },
    {
      name: "确认",
      type: "primary",
      icon: "Icon-Form-Select-Multiple-Nomal",
      selectBind: true,
      permissionCode: "B284",
      onClick: confirmInvoiceTask,
    },
    {
      name: "删除",
      type: "primary",
      icon: "gy-delete",
      selectBind: true,
      permissionCode: "B285",
      onClick: deleteInvoiceTask,
    },
    {
      name: "修改开票备注",
      type: "primary",
      icon: "gy-edit",
      selectBind: true,
      permissionCode: "B286",
      onClick: editInvoiceRemark,
    },
    {
      name: "修改开票内容",
      type: "primary",
      icon: "gy-edit",
      selectBind: true,
      permissionCode: "B287",
      onClick: editInvoiceContent,
    },
    {
      name: "票据发送",
      type: "primary",
      icon: "Icon-Btn-Submit-2",
      selectBind: true,
      permissionCode: "B288",
      onClick: sendInvoice,
    },
    {
      name: "取消发送",
      type: "primary",
      icon: "Icon-Btn-Delete2",
      selectBind: true,
      permissionCode: "B289",
      onClick: cancelSend,
    },
    {
      name: "恢复发送",
      type: "primary",
      icon: "gy-back",
      selectBind: true,
      permissionCode: "B290",
      onClick: recoverSend,
    },
    {
      name: "票据下载",
      type: "secondary",
      icon: "Icon-Btn-Download-4",
      selectBind: true,
      permissionCode: "B291",
      onClick: downloadInvocie,
    },
    {
      name: "票据文件获取",
      type: "secondary",
      icon: "Icon-Btn-Down",
      selectBind: true,
      permissionCode: "B292",
      onClick: getInvocieFile,
    },
    {
      name: "导出Excel",
      type: "secondary",
      icon: "gy-export",
      permissionCode: "B293",
      onClick: exportExcel,
    },
  ]);
  _this.voList.addTemplate([<Tooltip title={'新小微系统上线前已开票据请在Eleasing系统中下载、查阅。'}>
            <Icon type='gy-question' style={{ marginTop:'4px',fontSize:'18px',marginLeft: '5px', color: '#C5C5C5'}}/>
          </Tooltip>])
  _this.voList.setColFixed(['taskId','repaymentCustName','contractNo'], "left");

  _this.voList.setColumnTemplate("invoiceNos", (text, record, i) => {
    return <a onClick={() => openInvoiceInfo(record)}>{text}</a>;
  });
};

const dataReady = () => {
  const styleObj={display:'block',width:'200px',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'};
  // specialRequirement: 特殊要求 invoiceContent:开票内容  invoiceRemark:开票备注
  _this.voList.setColumnWidth(['invoiceContent','invoiceRemark', 'specialRequirement'],'200px');
  _this.voList.setColumnTemplate('invoiceContent', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    return (
      <AutoTooltip title={text}>
        <div style={style}>
          {text}
        </div>
      </AutoTooltip>
    )
  });
  _this.voList.setColumnTemplate('invoiceRemark', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    return (
      <AutoTooltip title={text}>
        <div style={style}>
          {text}
        </div>
      </AutoTooltip>
    )
  });
  _this.voList.setColumnTemplate('specialRequirement', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    style = { ...styleObj, ...style };
    return (
      <AutoTooltip title={text}>
        <div style={style}>
          {text}
        </div>
      </AutoTooltip>
    )
  });
  // 内容较短 解决挤压问题
  _this.voList.setColumnWidth(['seqNo'], '40px');
  _this.voList.setColumnWidth(['isAdvance', 'scheduleAmt','verificationAmt', 'invoiceAmt', 'invoiceType', 'invoiceNos', 'invoiceStatus', 'submitPersonName', 'submitDate', 'invoiceActualDate', 'feedbackDate', 'sendStatus'],'80px');
}
/** 发起开票 */
const pushInvoiceTask = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();

  const notRows = rows.filter((row) => row.taskStatus !== "draft");
  if (notRows && notRows.length > 0) {
    _this.$closeLoading();
    _this.$Message.error("请选择开票任务状态为草稿的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.post(`/fnat/invoiceTask/pushInvoiceTask`, { taskIds }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("发起开票成功！");
    } else {
      _this.$Message.error(value.msg || "发起开票失败！");
    }
    _this.$closeLoading();
    tableRefresh();
  }).catch((error) => {
    _this.$closeLoading();
    _this.$Message.error(error.message || "发起开票失败！");
  });
};
/** 撤销 */
const cancelInvoiceTask = () => {
  const rows = _this.voList.getSelectedRows();
  const checkResult = rows.some((row) => row.taskStatus !== "draft" && row.taskStatus !== "processing" && row.taskStatus !== "pendingChange" && row.taskStatus !== "pendingSpecial" && row.taskStatus !== "cancelFailed");
  if (checkResult) {
    _this.$Message.error("请选择开票任务状态为草稿或处理中或合同变更待确认或特殊开票待确认或撤销失败的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$openModal(<InvoiceTaskOperationInfo taskIds={taskIds} operationType={"Cancel"} label={"原因"} legend={"撤销操作记录"} />,
    {
      title: "开票撤销",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        const reason = component.getReason();
        if (reason) {
          _this.$openLoading();
          _this.$rest.post(`/fnat/invoiceTask/cancelInvoiceTask`, { taskIds, reason }, null, 'after').then((value) => {
            if (value && value.code === "00000000") {
              _this.$Message.success("撤销开票成功！");
              modal.close();
              tableRefresh();
            } else {
              _this.$Message.error(value.msg || "撤销开票失败！");
              btn.setLoading(false);
            }
            _this.$closeLoading();
          }).catch((error) => {
            _this.$closeLoading();
            _this.$Message.error(error.message || "撤销开票失败！");
            btn.setLoading(false);
          });
        } else {
          _this.$Message.error("请填写撤销原因");
          btn.setLoading(false);
        }
      },
    }
  );
};
/** 恢复 */
const recoverInvoiceTask = () => {
  const rows = _this.voList.getSelectedRows();
  const checkResult = rows.some((row) => row.taskStatus !== "cancelled");
  if (checkResult) {
    _this.$Message.error("请选择开票任务状态为已撤销的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$openModal(<InvoiceTaskOperationInfo taskIds={taskIds} operationType={"Recover"} label={"原因"} legend={"恢复操作记录"} />,
    {
      title: "恢复",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        const reason = component.getReason();
        if (reason) {
          _this.$openLoading();
          _this.$rest.post(`/fnat/invoiceTask/recoverInvoiceTask`, { taskIds, reason }, null, 'after').then((value) => {
            if (value && value.code === "00000000") {
              _this.$Message.success("恢复开票成功！");
              modal.close();
              tableRefresh();
            } else {
              _this.$Message.error(value.msg || "恢复开票失败！");
              btn.setLoading(false);
            }
            _this.$closeLoading();
          }).catch((error) => {
            _this.$closeLoading();
            _this.$Message.error(error.message || "恢复开票失败！");
            btn.setLoading(false);
          });
        } else {
          _this.$Message.error("请填写恢复原因");
          btn.setLoading(false);
        }
      },
    }
  );
};
/** 确认 */
const confirmInvoiceTask = () => {
  const rows = _this.voList.getSelectedRows();
  const checkResult = rows.some((row) => row.taskStatus !== "pendingChange" && row.taskStatus !== "pendingSpecial");
  if (checkResult) {
    _this.$Message.error("请选择开票任务状态为合同变更待确认或特殊开票待确认的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$openModal(<InvoiceTaskOperationInfo taskIds={taskIds} operationType={"Confirm"} label={"确认内容"} legend={"确认操作记录"} />,
    {
      title: "确认",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        const reason = component.getReason();
        if (reason) {
          _this.$openLoading();
          _this.$rest.post(`/fnat/invoiceTask/confirmInvoiceTask`, { taskIds, reason }, null, 'after').then((value) => {
            if (value && value.code === "00000000") {
              _this.$Message.success("确认成功！");
              modal.close();
              tableRefresh();
            } else {
              _this.$Message.error(value.msg || "确认失败！");
              btn.setLoading(false);
            }
            _this.$closeLoading();
          }).catch((error) => {
            _this.$closeLoading();
            _this.$Message.error(error.message || "确认失败！");
            btn.setLoading(false);
          });
        } else {
          _this.$Message.error("请填写确认内容");
          btn.setLoading(false);
        }
      },
    }
  );
};
/** 删除 */
const deleteInvoiceTask = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();
  const checkResult = rows.some((row) => row.taskStatus !== "draft" && row.taskStatus !== "cancelled");
  if (checkResult) {
    _this.$closeLoading();
    _this.$Message.error("请选择开票任务状态为草稿或已撤销的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.post(`/fnat/invoiceTask/deleteInvoiceTask`, { taskIds }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("删除成功！");
      tableRefresh();
    } else {
      _this.$Message.error(value.msg || "删除失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$closeLoading();
    _this.$Message.error(error.message || "删除失败！");
  });
};
/** 修改开票备注 */
const editInvoiceRemark = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  const checkResult = rows.some((row) => row.taskStatus !== "draft");
  if (checkResult) {
    _this.$Message.error("请选择开票任务状态为草稿的数据！");
    return;
  }

  const taskId = rows[0].taskId;
  _this.$openModal(<InvoiceTaskRemarkEditInfo taskId={taskId} operationType={"EditRemark"} label={"开票备注"} legend={"操作记录"} />,
    {
      title: "修改开票备注",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        _this.$openLoading();
        const invoiceRemark = component.getInvoiceRemark();
        _this.$rest.post(`/fnat/invoiceTask/editInvoiceRemark`, { taskId, invoiceRemark }, null, 'after').then((value) => {
          if (value && value.code === "00000000") {
            _this.$Message.success("修改开票备注成功！");
            modal.close();
            tableRefresh();
          } else {
            _this.$Message.error(value.msg || "修改开票备注失败！");
            btn.setLoading(false);
          }
          _this.$closeLoading();
        }).catch((error) => {
          _this.$closeLoading();
          _this.$Message.error(error.message || "修改开票备注失败！");
          btn.setLoading(false);
        });
      },
    }
  );
};
/** 修改开票内容 */
const editInvoiceContent = () => {
  const rows = _this.voList.getSelectedRows();
  if (rows.length > 1) {
    _this.$Message.warn("请选择一条数据！");
    return;
  }
  const checkResult = rows.some((row) => row.taskStatus !== "draft");
  if (checkResult) {
    _this.$Message.error("请选择开票任务状态为草稿的数据！");
    return;
  }

  const taskId = rows[0].taskId;
  _this.$openModal(<InvoiceTaskContentEditInfo taskId={taskId} operationType={"EditContent"} label={"开票内容"} legend={"操作记录"} />,
    {
      title: "修改开票内容",
      defaultButton: true,
      onOk: (modal, component, btn) => {
        _this.$openLoading();
        const invoiceContent = component.getInvoiceContent();
        _this.$rest.post(`/fnat/invoiceTask/editInvoiceContent`, { taskId, invoiceContent }, null, 'after').then((value) => {
          if (value && value.code === "00000000") {
            _this.$Message.success("修改开票内容成功！");
            modal.close();
            tableRefresh();
          } else {
            _this.$Message.error(value.msg || "修改开票内容失败！");
            btn.setLoading(false);
          }
          _this.$closeLoading();
        }).catch((error) => {
          _this.$closeLoading();
          _this.$Message.error(error.message || "修改开票内容失败！");
          btn.setLoading(false);
        });
      },
    }
  );
};
/** 票据发送 */
const sendInvoice = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();

  const taskStatusCheck = rows.some((row) => row.taskStatus !== "success");
  if (taskStatusCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择开票任务状态为处理成功的数据！");
    return;
  }

  const sendStatusCheck = rows.some(row => row.sendStatus === 'Cancelled');
  if (sendStatusCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发送状态为非已取消的数据！");
    return;
  }

  const invoiceCategoryCheck = rows.some((row) => row.invoiceCategory !== "invoicetype7" && row.invoiceCategory !== "invoicetype9" && row.invoiceCategory !== "invoicetype10" && row.invoiceCategory !== "invoicetype8");
  if (invoiceCategoryCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发票种类为增值税电子发票或数电票专用发票或数电票普通发票或电子收据的数据！");
    return;
  }
  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.post(`/fnat/invoiceTask/sendInvoice`, { taskIds }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("票据发送成功！");
      tableRefresh();
    } else {
      _this.$Message.error(value.msg || "票据发送失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$closeLoading();
    _this.$Message.error(error.message || "票据发送失败！");
  });
};
/** 取消发送 */
const cancelSend = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();
  const taskStatusCheck = rows.some((row) => row.taskStatus !== "success");
  if (taskStatusCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择开票任务状态为处理成功的数据！");
    return;
  }

  const sendStatusCheck = rows.some(row => row.sendStatus !== 'NotSend' && row.sendStatus !== 'PartiallySent');
  if (sendStatusCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发送状态为未发送或部分发送的数据！");
    return;
  }

  const invoiceCategoryCheck = rows.some((row) => row.invoiceCategory !== "invoicetype7" && row.invoiceCategory !== "invoicetype9" && row.invoiceCategory !== "invoicetype10" && row.invoiceCategory !== "invoicetype8");
  if (invoiceCategoryCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发票种类为增值税电子发票或数电票专用发票或数电票普通发票或电子收据的数据！");
    return;
  }
  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.post(`/fnat/invoiceTask/cancelSend`, { taskIds }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("取消发送成功！");
      tableRefresh();
    } else {
      _this.$Message.error(value.msg || "取消发送失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$closeLoading();
    _this.$Message.error(error.message || "取消发送失败！");
  });
};
/** 恢复发送 */
const recoverSend = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();

  const sendStatusCheck = rows.some((row) => row.sendStatus !== "Cancelled");
  if (sendStatusCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发送状态为已取消的数据！");
    return;
  }

  const invoiceCategoryCheck = rows.some((row) => row.invoiceCategory !== "invoicetype7" && row.invoiceCategory !== "invoicetype9" && row.invoiceCategory !== "invoicetype10" && row.invoiceCategory !== "invoicetype8");
  if (invoiceCategoryCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发票种类为增值税电子发票或数电票专用发票或数电票普通发票或电子收据的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.post(`/fnat/invoiceTask/recoverSend`, { taskIds }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("恢复发送成功！");
      tableRefresh();
    } else {
      _this.$Message.error(value.msg || "恢复发送失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$closeLoading();
    _this.$Message.error(error.message || "恢复发送失败！");
  });
};
/** 票据下载 */
const downloadInvocie = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();

  const taskStatuCheck = rows.some((row) => row.taskStatus !== "success");
  if (taskStatuCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择开票任务状态为处理成功的数据！");
    return;
  }

  const invoiceCategoryCheck = rows.some((row) => row.invoiceCategory !== 'invoicetype8' && row.invoiceCategory !== 'invoicetype7' && row.invoiceCategory !== 'invoicetype9' && row.invoiceCategory !== 'invoicetype10');
  if (invoiceCategoryCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发票种类为增值税电子发票、电子收据、数电票普通发票、数电票专用发票的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.download(`/fnat/invoiceTask/downloadInvocieByTaskId`, "post", JSON.stringify({ taskIds }), null, 'postJson', 'after').then(() => {
    _this.$closeLoading();
  }).catch(error => {
    _this.$closeLoading();
    _this.$Message.error(error.message || error);
  });
};
/** 票据文件获取 */
const getInvocieFile = () => {
  _this.$openLoading();
  const rows = _this.voList.getSelectedRows();

  const taskStatusCheck = rows.some((row) => row.taskStatus !== "success");
  if (taskStatusCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择开票任务状态为处理成功的数据！");
    return;
  }

  const invoiceCategoryCheck = rows.some((row) => row.invoiceCategory !== 'invoicetype8' && row.invoiceCategory !== 'invoicetype7' && row.invoiceCategory !== 'invoicetype9' && row.invoiceCategory !== 'invoicetype10');
  if (invoiceCategoryCheck) {
    _this.$closeLoading();
    _this.$Message.error("请选择发票种类为增值税电子发票、电子收据、数电票普通发票、数电票专用发票的数据！");
    return;
  }

  const taskIds = rows.map((row) => row.taskId);
  _this.$rest.post(`/fnat/invoiceTask/getInvocieFile`, { taskIds }, null, 'after').then((value) => {
    if (value && value.code === "00000000") {
      _this.$Message.success("票据文件获取成功！");
      tableRefresh();
    } else {
      _this.$Message.error(value.msg || "票据文件获取失败！");
    }
    _this.$closeLoading();
  }).catch((error) => {
    _this.$closeLoading();
    _this.$Message.error(error.message || "票据文件获取失败！");
  });
};
/** 导出Excel */
const exportExcel = () => {
  _this.voList.exportExcel(true, "开票任务管理.xlsx");
};

const tableRefresh = () => {
  _this.voList.refresh();
};

const openInvoiceInfo = (record) => {
  const taskId = record.taskId;

  _this.$openModal(<InvoiceInformationList taskId={taskId} />, {
    title: "发票详情",
    defaultButton: false,
    width: "70%",
    footer: [],
  });
};

const _render = () => {
  return (
    <DataTable
      dataFormId="fnat-InvoiceTaskList"
      // adSearchTerm={state.adSearchTerm}
      // openAdSearch={true}
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      pageSize={20}
      params={{}}
      selectionType={"multiple"}
      simpleTable={true}
      autoScroll={true}
    />
  );
};
</script>
