<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>

import {onUnmounted} from "vue";//引入

let _this = getCurrentInstance().proxy;
let insThis = {};

const props = defineProps({});


//清理
onUnmounted(()=>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
})

const state = reactive({
  adSearchTerm: { 'rentBalance': { value: [0.01, null], __opt: 'Range' } },
});

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: '发起投放',
      type: 'primary',
      selectBind: true,
      permissionCode: "B115",
      onClick: payApply,
    }, {
      name: '查看申请记录',
      type: 'primary',
      selectBind: true,
      permissionCode: "B499",
      onClick: viewApplyRecord,
    }
  ]);

  insThis.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return (
      <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  });

  insThis.voList.setColumnWidth(['procId'],'170px');
  insThis.voList.setColumnTemplate('procId', (text, record, i) => {
    return (
      <a onClick={() => viewWorkFlow(record)}>{text}</a>
    )
  });
}

const clickContractNo = (record) => {
  _this.$rest.get("/contract/verifyContractStage", { contractId: record.contractId }, undefined, "after").then((res) => {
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
  }).catch((error) => {
    // 处理异常
    _this.$Message.error(error.message)
  });
}

const viewWorkFlow = (record) => {
  const currentUserId = _this.$cache.getUser().id;

  _this.$rest.post(`/fund/payapply/getPayApplyWorkFlow/${record.procId}`, {}, undefined, "after").then((res) => {
    if (res.code === '00000000') {
      const workflow = res.data;
      if (workflow.status === 'finished' || workflow.status === 'reject' || workflow.status === 'abolished') {

        _this.$flexTabs.open(`${workflow.summary}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
          record: {
            taskId: workflow.taskId
          },
          preId: _this.$param().__id
        });
      } else {
        if (workflow.sponsor === currentUserId && (workflow.taskDefKey === 'PayApplyFlow_00' ||workflow.taskDefKey === 'PayApplyFlow_01' || workflow.taskDefKey === 'PayApplyFlow_01-1' || workflow.taskDefKey === 'PayApplyFlow_02') && workflow.status !== 'approving') {
          _this.$flexTabs.open(`${workflow.summary}`, 'After/Fund/PayApply/PayApplyProcessor', {
            _tabLeaveConfirm: true,
            record: workflow,
            preId: _this.$param().__id
          });
        } else {
          _this.$flexTabs.open(`${workflow.summary}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
            record: {
              taskId: workflow.taskId
            },
            preId: _this.$param().__id
          });
        }
      }
    } else {
      _this.$Message.error('未获取到流程数据！');
    }
  }).catch((error) => {
    // 处理异常
    _this.$Message.error(error.message)
  });
}

const payApply = () => {
  const row = insThis.voList.getSelectedRow();

  if (row.rentBalance <= 0) {
    _this.$Message.error('该合同资金已投放完毕，无需再发起投放流程！');
    return;
  }
  _this.$openLoading();
  _this.$rest.post(`/fund/payapply/startWorkflow/${row.contractId}/${row.stage}`, {}, null, 'after').then((value) => {
    if (value && value.code === '00000000') {
      _this.$flexTabs.open('投放申请详情', 'After/Fund/PayApply/PayApplyProcessor', {
        record: { taskId: value.data }, preId: _this.$param().__id
      });
      tableRefresh && tableRefresh();
      _this.$closeLoading();
    } else {
      _this.$Message.error(value.msg || "发起投放失败！");
      _this.$closeLoading();
    }
  }).catch((error) => {
    _this.$Message.error(error.message || '发起投放失败！');
    _this.$closeLoading()
  });
}


const viewApplyRecord = () => {
  const row = insThis.voList.getSelectedRow();

  if (!row.procId) {
    _this.$Message.error('该合同暂未发起投放申请，无法查看申请记录！');
    return;
  }


  _this.$flexTabs.open('查看流程', 'After/Fund/PayApply/PayApplyRecordFlowList', {
    ...row,
  });
}

const tableRefresh = () => {
  insThis.voList.refresh();
}

const _render = () => {
  return (
    <DataTable
      dataFormId="payapply-PayApplyList"
      adSearchTerm={state.adSearchTerm}
      openAdSearch={true}
      autoScroll={true}
      formReady={formReady}
      contextPath="after"
      pageSize={20}
      params={{}}
      enableTotal
    />
  )
}
</script>
