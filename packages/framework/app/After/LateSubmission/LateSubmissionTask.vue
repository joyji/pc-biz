<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { cache } from "@amix/tools";
import { Tooltip } from 'ant-design-vue';
let _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);
const user = cache.getUser();
onMounted(() => {
  console.log("逾期报送任务列表·······")
  console.log(user)

})
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnWidth(['contractNo'], '220px');
  _this.voList.setColumnTemplate('contractNo', (text, record, i, e) => {
    let style = (e && e.width) ? {width:e.width} : {}; // 获取初始宽度
    const styleObj = {width: '220px', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'no-wrap'};
    style = { ...styleObj, ...style };
    return (
        <div style={style}>{text}</div>
    )
  })
  _this.voList.setColumnTemplate('lateSubmissionTaskId', (text, record, i) => {
    if (record.migrationFlag!=='Y'){
      if (record.taskType === 'LateSub') {
        return (<a onClick={() => launch(text, record, i)}>{text}</a>)
      } else {
        return (<a onClick={() => launchExtra(text, record, i)}>{text}</a>)
      }
    }
  })
  _this.voList.addButton(
    [{
      danger: true,
      name: '删除',
      onClick: deletelist,
      permissionCode: 'B158'

    }]
  );
  _this.voList.setColFixed(['taskType','lateSubmissionTaskId','genType','taskStatus'],'left')

}

const launch = (text, record, i) => {
  if (record.taskStatus === 'Abolished'|| record.taskStatus === 'Finish') {
    _this.voList.invoke('getTaskId', {
      submissionTaskId: record.lateSubmissionTaskId,
      type : 'LateSubmissionProcess',
    }).then((value) => {
      _this.$flexTabs.open("逾期报送详情", "Common/Workflow/TaskProcess/HistTaskPage", {
        record: {
          taskId: value.taskId,
          objectKey: "LateSubmissionProcess",
          objectNo: value.taskId,
        },
        preId: _this.$param().__id,
      })
    })
  } else {
  _this.voList.invoke('relaunch', {
    submissionTaskId: record.lateSubmissionTaskId,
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
      },
    });
  }).catch(e => {
    _this.$Modal.error({
      title: '发起逾期流程发生错误',
      content: e.message
    });
  })
}
}

const launchExtra = (text, record, i) => {
  if (record.taskStatus === 'Abolished'|| record.taskStatus === 'Finish' || record.taskStatus === 'Reject') {
    _this.voList.invoke('getTaskId', {
      submissionTaskId: record.lateSubmissionTaskId,
      type : 'ExtraSubmissionProcess',
    }).then((value) => {
      _this.$flexTabs.open("例外详情", "Common/Workflow/TaskProcess/HistTaskPage", {
        record: {
          taskId: value.taskId,
          objectKey: "ExtraSubmissionProcess",
          objectNo: value.taskId,
        },
        preId: _this.$param().__id,
      })
    })
  } else {
    _this.voList.invoke('relaunchExtra', {
      submissionTaskId: record.lateSubmissionTaskId,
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
}

const deletelist = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0) {
    console.log(JSON.stringify(selectedRows)+"=======================>")
    if (selectedRows[0].genType ==='System' || selectedRows[0].createdBy !== _this.$cache.getUser().id || selectedRows[0].taskStatus!=='Wait'){
      _this.$Notify.info("仅可删除【本用户创建的】、且为【待提交】状态的数据！")
      return;
    }

    _this.$Modal.confirm({
      title: "操作提示",
      content: "是否确认删除？",
      onOk: () => {
        const lateSubmissionTaskIds = []
        const contractIdArray = []
        selectedRows.forEach((item) => {
          lateSubmissionTaskIds.push(item.lateSubmissionTaskId)
        })

        _this.voList.invoke('logicDel', {
          ...selectedRows[0]
        }).then((value) => {
          loadTbl()
          _this.$Notify.success("操作成功");
        }).catch(e => {

          _this.$Modal.error({
            title: '删除发生错误',
            content: e.message
          });
        })
      },
      onCancel() {
      }
    })
  } else {
    _this.$Notify.info("请选择要删除的数据");
  }
}

const loadTbl = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="latesubmission-latesubmissionTaskList"
      formReady={formReady}
      contextPath="after"
      params={{}}
      autoScroll={true}
      pageSize={20}
    />
  )
}
</script>
