<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {getPermissions} from "@/lib/permissions";

const props = defineProps({
  contractStatus: String,
  close: Function
})
const _this = getCurrentInstance().proxy;
_this.projNameFunction = {
  code: "projName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickProjName(record)}>{text}</a>
    )
  }
}
_this.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}
const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.setColumnTemplate(_this.projNameFunction.code, _this.projNameFunction.cb);
  _this.volist.setColumnTemplate(_this.contractNoFunction.code, _this.contractNoFunction.cb);
};

const addContractSignApply = (cb) => {
  return new Promise((resolve, reject) => {
    _this.$openLoading('发起合同签约流程中。。。',2000,{maxHeight:'100vh'})
    const row = _this.volist.getSelectedRow();
    _this.$rest.post("/contractSign/startContractSignFlow", {
      'contractApplyId': row.contractApplyId
    },undefined,"mid").then(result => {
      if (result) {
        resolve(result);
      } else {
        resolve(false);
      }
      _this.$closeLoading()
    }).catch(e => {
      reject(e);
      _this.$closeLoading()
    });
  });
}

const addContractCancelApply = (cb) => {
  return new Promise((resolve, reject) => {
    _this.$openLoading('发起合同撤销流程中。。。',2000)
    const row = _this.volist.getSelectedRow();
    _this.$rest.post("/contractCancel/startContractCancelFlow", {
      'contractApplyId': row.contractApplyId
    },undefined,"mid").then(result => {
      if (result) {
        resolve(result);
      } else {
        resolve(false);
      }
      _this.$closeLoading()
    }).catch(e => {
      reject(e);
      _this.$closeLoading()
    });
  });
}

const addContractChangeApply = (cb) => {
  return new Promise((resolve, reject) => {
    _this.$openLoading('发起合同变更流程中。。。',2000)
    const row = _this.volist.getSelectedRow();
    _this.$rest.post("/contractChange/startContractChangeFlow", {
      'contractApplyId': row.contractApplyId
    },undefined,"mid").then(result => {
      if (result) {
        resolve(result);
      } else {
        resolve(false);
      }
      _this.$closeLoading()
    }).catch(e => {
      reject(e);
      _this.$closeLoading()
    });
  });
}

const getSelectedRow = () => {
  return _this.volist.getSelectedRow();
}
// 跳转项目台账
const clickProjName = (record) => {
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: record.projManageId,
      projNo:record.projNo,
      procId: res,
      workflowTask : workflowTask,
      readOnly: true
    })
  });

  props.close && props.close()
}
// 跳转合同台账
const clickContractNo = (record) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: record.contractId
      }, undefined, "after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projManageId: data.projManageId,
          custName: data.custName,
          projNo: data.projNo,
          contractNo: data.contractNo,
          custId: data.custId,
        });
        props.close && props.close()

      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}

const render = () => {
  return (<DataTable
      dataFormId="contractsign-ContractChooseList"
      formReady={formReady}
      contextPath="mid"
      enableTotal
      params={{
        contractStatus: props.contractStatus
      }}
  />)
}

defineExpose({
  addContractSignApply,
  addContractCancelApply,
  addContractChangeApply,
  getSelectedRow
})

</script>
<style lang="less">

</style>
