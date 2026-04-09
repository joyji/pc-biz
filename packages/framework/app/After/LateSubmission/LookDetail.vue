<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {h} from "vue";
import numeral from "numeral";
import PersonAmtList from "./PersonAmtList.vue";

let _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

onMounted(() => {
  console.log("查看明细·······")
  console.log(props.param)
});
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('personAmt', (text, record, i) => {
    if(text===undefined||text===null){
      return '--'
    }
    return (<a onClick={() => openPersonAmtPage(text, record, i)}>{numeral(text).format('0,0.00')}</a>)
  })
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    return (<a onClick={() => clickContractNo(text, record, i)}>{text}</a>)
  })
  _this.voList.setColumnTemplate('lateTaskStatus', (text, record, i) => {
    if ('Y' !== record.latMigrationFlag) {
      return (<a onClick={() => goToLateTaskStatus(record)}>{text}</a>)
    }
  })
  _this.voList.setColumnTemplate('extTaskStatus', (text, record, i) => {
    if ('Y' !== record.extMigrationFlag) {
      return (<a onClick={() => goExtTaskStatus(record)}>{text}</a>)
    }
  })
  // 特殊核销金额不为0行高亮
  _this.voList.setColumnTemplate('specialAmt', (text, record, i) => {
    const val = text > 0 ? '是' : '否';
    return h("div", { class: val === '是' ? "highLightCell" : '', innerText: text });
  });
  _this.voList.addButton(
    [{

      name: '发起报送例外审批',
      type: "primary",
      onClick: launchExtraSub,
      permissionCode: "B155"
    }]
  )
}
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
const openPersonAmtPage = (text, record, i) => {
  _this.$openModal(<PersonAmtList param={{capitalScheduleId:record.capitalScheduleId}} />, {
    defaultButton: true,
    title: '人工查账',
    width: '60%',
    onOk: (modal, component, btn) => {


      modal.close()  // 请求成功处理"
    },
    onCancel: (a, b) => {
    }
  });
}

const dataReady = (voList) => {
};
const launchExtraSub = () => {
  const selected= _this.voList.getSelectedRows()
  _this.$rest.post('/latesubmission/checkExtraLaunch', {
    "contractIds": props.param.contractId,
    'data':selected
  }, null, 'after').then((value) => {
    if (value.code === "00009999") {
      // 校验不通过
      _this.$Notify.error(value.msg);
    } else {
      _this.voList.invoke('launchExtra', {
        "contractNo": props.param.contractNo,
        "contractId": props.param.contractId,
        "selected":selected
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
          },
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
  //

}
const _render = () => {
  return (
    <DataTable
      dataFormId="latesubmission-lookDetail"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{ contractId: props.param.contractId }}
    />
  )
}
</script>
