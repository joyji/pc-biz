<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { h } from "vue";
import { openCustDetailPage } from'@/hooks/useAfterApiHook'


let _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);
onMounted(() => {
  console.log("逾期报送列表·······")
  console.log(props.param)
  console.log("================>>>")
})
const formReady = (voList) => {
  _this.voList = voList
  // _this.voList.setColumnTemplate('operate', (text, record, i) => {
  //   return (<a onClick={() => detail(text, record, i)}>查看明细</a>)
  // })
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return (<a onClick={() => clickContractNo(text, record, i)}>{text}</a>)
  })
  _this.voList.setColumnTemplate('lateTaskStatus', (text, record, i) => {
    if (record.latMigrationFlag !== 'Y'){
      return (<a onClick={() => goToLateTaskStatus(record)}>{text}</a>)
    }
  })
  _this.voList.setColumnTemplate('extTaskStatus', (text, record, i) => {
    if (record.extMigrationFlag !== 'Y'){
      return (<a onClick={() => goExtTaskStatus(record)}>{text}</a>)
    }
  })
  _this.voList.setColumnTemplate('repaymentCustName', (text, record, i) => {
    return (<a onClick={() => openEnterpriceReceiverModal(text,record,i)}>{text}</a>)
  })
  // 特殊核销金额不为0行高亮
  _this.voList.setColumnTemplate('specialAmt', (text, record, i) => {
    const val = text > 0 ? '是' : '否';
    return h("div", { class: val === '是' ? "highLightCell" : '', innerText: text });
  });
  _this.voList.setColumnTemplate('subStatusNum', (text, record, i) => {
    if (text === '1') {

      return ('未报送')
    } else if (text === '2') {
      return ('已报送')
    } else {
      return ('超期未报送')
    }

  })
  _this.voList.setColumnTemplate('subContent', (text, record, i) => {

    if (record.subContent == null) {
      console.log("--->>>>>")
      console.log(record)
      if (record.lateBound > 0) {
        return ('逾期租金')
      } else if (record.latePenalty > 0) {
        return ('罚息')
      } else {
        return (text)
      }
    } else {
      return (text)
    }

  })
  _this.voList.addButton(
    [
      {
        name: "发起逾期报送",
        type: "primary",
        onClick: launchLateSub,
        permissionCode: "B154"
      },
      {
        name: "发起报送例外审批",
        type: "primary",
        onClick: launchExtraSub,
        permissionCode: "B155"
      },
      {
        name: "查看明细",
        type: "primary",
        onClick: detail,
        permissionCode: "B156"
      },
      {
        name: "导出",
        onClick: exportData,
        permissionCode: "B157"
      }
    ]
  )
  _this.voList.setColFixed(['repaymentCustName','contractNo'],'left')

}
/**
 * 发起逾期报送
 */
const launchLateSub = () => {

  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0) {
    const contractNoArray = []
    const contractIdArray = []
    selectedRows.forEach((item) => {
      contractNoArray.push(item.contractNo)
      contractIdArray.push(item.contractId)
    })
    // 发起校验逻辑
    _this.$rest.post('/latesubmission/checkLateLaunch', {
      "contractIds": contractIdArray.join(",")
    }, null, 'after').then((value) => {
      if (value.code === "00009999") {
        _this.$Notify.error(value.msg);
      } else {
        // 校验合同报送状态和报送内容
        const r = selectedRows.filter(item => item.subStatus === 'Subed' && item.subContent === '3')
        console.log(r)
        if (r.length > 0) {
          _this.$Notify.error("请选择【未报送/超期未报送】或【报送内容不为“逾期租金+罚息”】的数据！");
          return;
        }

        // 校验通过发起流程
        _this.voList.invoke('launch', {
          contractNos: contractNoArray.join(","),
          contractIds: contractIdArray.join(",")
        }).then((value) => {
          _this.$flexTabs.open('逾期报送详情', 'After/LateSubmission/LateSubmissionProcessor', {
            record: {
              taskId: value.taskId,
              procInstId: value.procInstId,
              procId: value.procId,
              contractNos: value.contractNos,
              submissionTaskId: value.submissionTaskId,
              contractIds: value.contractIds,
              taskDefKey: value.taskDefKey,
              firstLaunch: value.firstLaunch,
            }, preId: props.param.__id,
          });

        }).catch(e => {

          _this.$Modal.error({
            title: '发起逾期流程发生错误',
            content: e.message
          });
        })
      }

    }).catch(e => {
      _this.$Notify.error(e.message);
    });


  } else {
    _this.$Modal.info({
      title: '消息提醒',
      content: '请选中要操作的数据!'
    });
  }
}

/**
 * 发起例外报送
 */
const launchExtraSub = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0) {
    const contractNoArray = []
    const contractIdArray = []
    selectedRows.forEach((item) => {
      contractNoArray.push(item.contractNo)
      contractIdArray.push(item.contractId)
    })
    // 发起校验逻辑
    _this.$rest.post('/latesubmission/checkExtraLaunch', {
      "contractIds": contractIdArray.join(",")
    }, null, 'after').then((value) => {
      if (value.code === "00009999") {
        // 校验不通过
        _this.$Notify.error(value.msg);
      } else {
        _this.voList.invoke('launchExtra', {
          contractNos: contractNoArray.join(","),
          contractIds: contractIdArray.join(",")
        }).then((value) => {
          _this.$flexTabs.open('例外详情', 'After/LateSubmission/ExtraSubmissionProcessor', {
            record: {
              taskId: value.taskId,
              procInstId: value.procInstId,
              procId: value.procId,
              contractNos: value.contractNos,
              submissionTaskId: value.submissionTaskId,
              contractIds: value.contractIds,
              taskDefKey: value.taskDefKey,
              firstLaunch: value.firstLaunch,
            }, preId: props.param.__id,
          });
        }).catch(e => {
          _this.$Modal.error({
            title: '发起例外流程发生错误',
            content: e.message
          });
        })
      }
    }).catch(e => {
      _this.$Notify.error(e.message);
    });
  } else {
    _this.$Modal.info({
      title: '消息提醒',
      content: '请选中要操作的数据!'
    });
  }
}

const exportData = () => {
  _this.voList.exportExcel(true, '逾期报送信息.xlsx');
}

// 跳转到客户详情
const openEnterpriceReceiverModal = (text,record,i) => {
  debugger
  openCustDetailPage(_this, record.repaymentCustId,true);
}

const clickContractNo = (text, record, i) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: record.contractId
      },undefined,"after")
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

      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}


const detail = () => {
  console.log("查看明细")
  const rows = _this.voList.getSelectedRows()
  if (rows.length === 0) {
    _this.$Message.info("请选择要查看的数据");
    return;
  }
  if (rows.length > 1) {
    _this.$Message.info("仅可选择一条数据");
    return;
  }
  const record = rows[0]
  _this.$flexTabs.open('查看明细', 'After/LateSubmission/LookDetail', { contractId: record.contractId, contractNo: record.contractNo });
}
const dataReady = (voList) => {
};
// 跳转到逾期报送流程页面
const goToLateTaskStatus = (record) => {
  getTaskId(record, () => {
    const url = 'Common/Workflow/TaskProcess/HistTaskPage'
    _this.$flexTabs.open("逾期报送流程", url, { record, indexRefresh: _this.voList.refresh, preId: props.param.__id,readOnly:true })
  })
}

// 例外报送流程
const goExtTaskStatus = (record) => {
  getExtTaskId(record, () => {
    const url = 'Common/Workflow/TaskProcess/HistTaskPage'
    _this.$flexTabs.open("例外报送流程", url, { record, indexRefresh: _this.voList.refresh, preId: props.param.__id })
  })
}

const getTaskId = (record, callback) => {
  _this.voList.invoke('getTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res.taskId;
      callback && callback(record);
    }
  })
}

const getExtTaskId = (record, callback) => {
  _this.voList.invoke('getExtTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res.taskId;
      callback && callback(record);
    }
  })
}


const _render = () => {
  return (
    <DataTable
      dataFormId="latesubmission-latesubmissionList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      autoScroll={true}
      selectionType="multiple"
      params={{}}
      pageSize={20}
    />
  )
}
</script>
