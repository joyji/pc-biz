<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {openCustDetailPage} from "@/hooks/useAfterApiHook";
import {Button, DataTable, DetailInfo, Modal, rest, Upload} from '@amix/components';
let _this  = getCurrentInstance().proxy;
let insThis = {};
const props = defineProps(["param","reading"]);

const state = reactive({
})

const listFormReady = (voList) => {
    insThis.voList = voList;
  insThis.voList.setColFixed(['contractNo'],'left')
  if (!props.param.readOnly) {
    insThis.voList.addTemplate([
      <Upload
          name='导入'
          disabled={props.param.readOnly}
          action={`/performance/importAnalysis/${props.param.procId}`}
          onChange={Callback}
          customDocumentSuffix={['.xls', '.xlsx']}
      />
    ])
    insThis.voList.addButton([{
      name: '导出',
      onClick: exportExl
    }])
    insThis.voList.addButton([{
      name: '删除',
      onClick: deleteDate,
      disabled: props.param.readOnly
    }])
  } else {
    insThis.voList.addButton([{
      name: '导出',
      onClick: exportExl
    }])
  }
}

const listDataReady = (voList) =>{
  insThis.voList = voList;
  const projNameFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => goToContract(record)}>{text}</a>
      )
    }
  }
  const clickProjNoFunction = {
    code: "projNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickProjName(record)}>{text}</a>
      )
    }
  }
  const clickCustNameFunction = {
    code: "custName",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickCustName(record)}>{text}</a>
      )
    }
  }
  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  voList.setColumnTemplate(clickProjNoFunction.code, clickProjNoFunction.cb);
  voList.setColumnTemplate(clickCustNameFunction.code, clickCustNameFunction.cb);
}
// 跳转合同详情
const goToContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: record.contractStage,
    contractId: record.contractId,
    supplierId: record.supplierId,
    projManageId: record.pmId,
    custName: record.custName,
    projNo: record.projNo,
    contractNo: record.contractNo,
    custId: record.custId,
  });
}
// 跳转项目台账
const clickProjName=(record)=>{
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: record.projManageId,
      projNo:record.projNo,
      procId: res,
      workflowTask,
      readOnly: true
    })
  });
}
// 跳转客户详情
const clickCustName = (record) => {
  openCustDetailPage(_this, record.custId);
}

const infoFormReady = (voInfo) => {
    insThis.voInfo = voInfo;
}

const infoDataReady = (voInfo) =>{
    insThis.voInfo = voInfo;
}

const tempSave =() =>{
  return new Promise((resolve, reject) => {
    insThis.voInfo.saveData((err, values) => {
      if (err) {
        _this.$Message.error(err.message);
        return Promise.reject();
      } else {
        let allData = insThis.voList.getData();
        _this.$rest.post(`/performance/saveList`, allData, undefined, "after").then((res) => {
          insThis.voList.refresh();
          resolve();
        }).catch((e) => {
          _this.$Message.error(e.message);
          return Promise.reject();
        });
      }
    });
  }).catch(err => {
    return Promise.reject();
  })
}

const commit =() =>{
  let allData = insThis.voList.getData();
  _this.$openLoading();
  return new Promise((resolve, reject) => {
    insThis.voInfo.saveData((err, values) => {
      if (err) {
        _this.$Message.error(err.message);
        return Promise.reject();
      } else {
        _this.$rest.post(`/performance/checkSaveList/${props.param.procId}`, allData, undefined, "after").then((res) => {
          insThis.voList.refresh();
          _this.$closeLoading();
          resolve();
        }).catch((e) => {
          _this.$Message.error(e.message);
          _this.$closeLoading();
          return Promise.reject();
        });
      }
    });
  }).catch(err => {
    return Promise.reject();
  })
}

const exportExl = ()=>{
  insThis.voList.setParams({exportFlag:'NoSum', id: props.param.procId })
  insThis.voList.exportExcel(true, '业绩分成_' + _this.$dayjs(new Date()).format('YYYYMMDD') + '.xlsx',undefined, undefined,undefined,'PerformanceSharingHander');
  insThis.voList.setParams({exportFlag:'YesSum', id: props.param.procId })
}

const deleteDate = () => {
  const row = insThis.voList.getSelectedRow();
  if (!row) {
    _this.$Message.error("请选中一条记录");
    return;
  }
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: "是否确认删除本行数据?",
    onOk: () => {
      insThis.voList
        .invoke("delete", row)
        .then((res) => {
          _this.$Message.info("删除成功");
          insThis.voList.refresh();
        })
        .catch((e) => {
          _this.$Message.error(e.message);
        });
    },
  });
};

const Callback = async (handleType,file,obj) => {
  if (handleType === 'done') {
    _this.$closeLoading();
    if (file.response.code == '00000000') {
      _this.$Message.success('导入成功');
      insThis.voList.refresh();
      props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
    } else if (file.response.code == '1000') {
      insThis.voList.refresh();
      Modal.confirm({
        title: '导入成功',
        width: 1000,
        defaultButton: false,
        content: <div>
          <div>文件导入失败，失败原因如下:</div>
          <table className="tbPsa" cellSpacing="0" cellPadding="0">
            <tr>
              <td>序号</td>
              <td>检查内容</td>
              <td className="lasttdPsa">说明</td>
            </tr>
            {Object.keys(file.response.message).map((i, idx) => {
              let msg= file.response.message[i].map(it=><div>{it}</div>)
              return <tr>
                <td>{idx+1}</td>
                <td>{i}</td>
                <td>{msg}</td>
              </tr>
            })}
          </table>
        </div>,
        onOk:()=>{
        },
        onCancel:async ()=>{
        }
      })
      props?.changeVatInvoiceCopyAmt && props.changeVatInvoiceCopyAmt()
    } else if (file.response.code == '01109999') {
      insThis.voList.refresh();
      Modal.confirm({
        title: '导入失败',
        width: 1000,
        defaultButton: false,
        content: <div>
          <div>文件导入失败，失败原因如下:</div>
          <table className="tbPsa" cellSpacing="0" cellPadding="0">
            <tr>
              <td>序号</td>
              <td>检查内容</td>
              <td className="lasttdPsa">说明</td>
            </tr>
            {Object.keys(file.response.message).map((i, idx) => {
             let msg= file.response.message[i].map(it=><div>{it}</div>)
              return <tr>
                <td>{idx+1}</td>
                <td>{i}</td>
                <td>{msg}</td>
              </tr>
            })}
          </table>
        </div>,
        onOk:()=>{
        },
        onCancel:async ()=>{
        }
      })
    } else {
      _this.$Message.error('导入失败');
    }
  }
  if (handleType === 'error') {
    _this.$closeLoading();
    _this.$Message.error('导入失败');
    insThis.voList.refresh()
  }
  if(handleType==='uploading'){
    _this.$openLoading('导入中...')
  }
}

const render = ref(null);
const checkApprovalStatus = () => {
  _this.$rest.get(`/performance/checkApprovalStatus/${props.param.applyId}`, undefined, undefined, "after").then((res) => {
    if (res.data) {
      render.value = (
          <div>
            <DetailInfo
                dataFormId="performance-PerformanceSharingApply"
                contextPath={"after"}
                formReady={infoFormReady}
                dataReady={infoDataReady}
                params={{ id: props.param.procId }}
                reading={props.param.readOnly}
            />
            <DataTable
                dataFormId="performance-PerformanceSharingApprovaInfoList"
                contextPath={"after"}
                formReady={listFormReady}
                dataReady={listDataReady}
                autoScroll={true}
                multiSelect={true}
                params={{ id: props.param.procId }}
                pageSize={20}
                enableTotal
                scroll={{y:240}}
            />
          </div>
      );
    } else {
      render.value = (
          <div>
            <DetailInfo
                dataFormId="performance-PerformanceSharingApply"
                contextPath={"after"}
                formReady={infoFormReady}
                dataReady={infoDataReady}
                params={{ id: props.param.procId }}
                reading={props.param.readOnly}
            />
            <DataTable
                dataFormId="performance-PerformanceSharingInfoList"
                contextPath={"after"}
                formReady={listFormReady}
                dataReady={listDataReady}
                autoScroll={true}
                multiSelect={true}
                params={{ id: props.param.procId }}
                pageSize={20}
                enableTotal
                scroll={{y:240}}
            />
          </div>
      );
    }
  });
};

//页面挂载前，初始化数据源
onBeforeMount(() => {
  checkApprovalStatus();
});

//清理
onUnmounted(() => {
  Object.keys(insThis).map((key) => {
    insThis[key] = null;
  });
});

defineExpose({
  tempSave,commit
})
</script>

<style lang="less">
.tbPsa{
  width: 100%;
  border:1px solid #ccc;
  td{
    color:#000;
    border-right: 1px solid #ccc;
    border-bottom: 1px solid #ccc;
  }
  td.lasttdPsa{
    border-right: none !important;
  }
}
</style>