<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { getPermissions } from "@/lib/permissions";
import {nextTick} from "vue";

const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "新增现场催收申请",
      type: "primary",
      // permissionCode: "B166",
      onClick: addCollApply,
    },
    {
      name: "删除",
      type: 'primary',
      onClick: del,
      selectBind: true
    },
  ]);
  _this.volist.setColumnTemplate("procId", (text, record, i) => {
    return (
      <div>
        <a onClick={() => openTaskInfo(record)}>{text}</a>
      </div>
    )
  })
  _this.volist.setColFixed(["procId", "payerName"], 'left');
  //

};
const del= async() =>{
  let selectedRows = _this.volist.getSelectedRows();
  let isCheck = false;
  // 检查数据状态为
  selectedRows.forEach(item => {
    if (item.processStatus !== 'presubmit') {
      isCheck = true;
    }
  });
  if (isCheck) {
    _this.$Message.error("请删除待提交状态流程的流程！");
    return;
  }

  await _this.volist.deleteRows(selectedRows);
  nextTick(()=>{
    _this.unselectList.refresh();
  })

}
const openTaskInfo = (record) => {
  _this.volist.invoke('getWorkflowProc', {id: record.id}).then((data) => {
      _this.$closeLoading()
      if (!data) {
        _this.$Message.error("获取现场申请流程出错！");
        return;
      }
      if (data.latestTasks && data.latestTasks.length > 0) {
        const task = data.latestTasks[0];
        const procInstId = data.procInstId;
        const proId = data.proId;
        if (record.flowEnd === 'N') {
          // 发起岗位任务-打开处理
          _this.$flexTabs.open(`现场催收-申请流程`, 'After/Collection/Inpection/CollApplyProcess', {
            record: {
              taskId: task.taskId,
              taskName: task.taskName,
              procInstId,
              procId: procInstId,
              procDefId: data.procDefId,
              pageParam: data.pageParam,
              taskDefKey: task.taskDefKey
            }, preId: props.param.__id
          });
        } else {
          _this.$flexTabs.open(`现场催收-申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
            record: {
              procId: proId,
              objectKey: "LawsuitFeeProcess",
              objectNo: task.taskId,
            },
            contextPath: 'After'
            , preId: props.param.__id
          });
        }
      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
};
const addCollApply = () => {
  _this.$openLoading()
  _this.volist.invoke('launch', {}).then((data) => {
    _this.$closeLoading()
    if (!data) {
      _this.$Message.error("发起现场催收申请流程出错！");
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];

      const procInstId = data.procInstId;
      if (task.taskDefKey === 'CollApply01') {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`现场催收-申请流程`, 'After/Collection/Inpection/CollApplyProcess', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
      } else {
        _this.$flexTabs.open(`现场催收-申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.param.__id
        });
      }
    }
  }).catch(e => {
    _this.$closeLoading()
    _this.$Modal.error({
      title: '发起现场催收申请流程发生错误',
      content: e.message
    });
  })

}




const render = () => {
  return (
    <div>
      <div>
        <DataTable dataFormId="inpection-CollApplyList"
          formReady={formReady}
          contextPath="after"
          pageSize={20}
          selectionType="multiple"
          autoScroll={true}
        />
      </div>
    </div>
  );
};
</script>
