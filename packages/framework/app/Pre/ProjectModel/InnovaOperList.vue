<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { cache } from "@amix/tools";
const _this = getCurrentInstance().proxy;

const props = defineProps(["preId","proNumber", "flowType", "preId"]);
const formReady = async (volist) => {
  _this.volist = volist;

  _this.volist.setColumnTemplate("procId", (text, record, i) => {
    return (
        <div>
          <a onClick={() => openTaskInfo(record)}>{text}</a>
        </div>
    )
  })

};

const openTaskInfo = (record) => {
  let userId = cache.getUser().id;

  let ms = (record.flowType === 'InnovaManagerChangeProcess') ? "变更" : "";
  _this.volist.invoke('getWorkflowProc', {id: record.id, flowType: record.flowType}).then((data) => {
    _this.$closeLoading()
    if (!data) {
      _this.$Message.error("专案模型管理"+ ms +"申请流程出错！");
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];
      const procInstId = data.procInstId;
      const procId = data.procId;
      if (userId === record.createdBy && 'presubmit' === record.processStatus) {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`专案模型管理` + ms +`申请流程`, 'Pre/InnovaManager/InnovaManagerProcess', {
          record: {
            taskId: task.taskId,
            taskName: task.taskName,
            procInstId,
            procId: procInstId,
            procDefId: data.procDefId,
            pageParam: data.pageParam,
            taskDefKey: task.taskDefKey
          }, preId: props.preId
        });
      } else {
        _this.$flexTabs.open(`专案模型管理` + ms +`申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
          record: {
            procId: procId,
            objectNo: task.taskId,
          },
          contextPath: 'Pre'
          , preId: props.preId
        });
      }
    }
  }).catch((res) => {
    _this.$Message.error(res.message)
  })
};


const tableRefresh = () => {
  _this.volist.refresh();
};
const render = () => {
  return (
    <div>
      <DataTable dataFormId="innova-ProjectModelOperList"
        formReady={formReady}
        contextPath="pre"
        params={{
          proNumber: props.proNumber
        }}
      />
    </div>
  );
};
defineExpose({
  tableRefresh
});
</script>
