<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { getPermissions } from "@/lib/permissions";
import {nextTick} from "vue";
import InnovaOperList from './InnovaOperList.vue';
import { cache } from "@amix/tools";
import { useAppStore } from '@/stores/app'
const store = useAppStore()


const _this = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = async (volist) => {
  _this.volist = volist;
  _this.volist.addButton([
    {
      name: "新增",
      type: "primary",
      permissionCode: "B701",
      onClick: addInnovaApply,
    },
    {
      name: "变更",
      type: "primary",
      permissionCode: "B702",
      onClick: changeInnovaApply,
    },
    {
      name: "操作记录",
      type: "primary",
      permissionCode: "B703",
      onClick: queryInnovaOperList,
    },
    {
      name: "删除",
      type: 'primary',
      permissionCode: "B704",
      onClick: del
    },
    {
      name: "下载模板",
      permissionCode: "B705",
      onClick: downloadTemplate
    },
    {
      name: "导出",
      onClick: exportExcel,
      permissionCode: "B706",
    }
  ]);
  _this.volist.setColumnTemplate("procId", (text, record, i) => {
    return (
      <div>
        <a onClick={() => openTaskInfo(record)}>{text}</a>
      </div>
    )
  })
  _this.volist.setColFixed(["procId", "proNumber"], 'left');
  //

};




const del= () =>{
  let selectedRows = _this.volist.getSelectedRows();
  if (!selectedRows || selectedRows.length == 0) {
    _this.$Message.error('请选中一条');
    return;
  }
  if (selectedRows.length > 0) {
      let isCheck = false;
      // 检查数据状态为
      selectedRows.forEach(item => {
        if (item.processStatus !== 'presubmit') {
          isCheck = true;
        }
      });
      if (isCheck) {
        _this.$Message.error("仅能删除待提交记录");
        return;
      }
  }
  _this.$Modal.confirm({
    title: '删除提示',
    content: '是否确认删除',
    onOk: () => {
      _this.volist.deleteRows(selectedRows);
    },
    onCancel() {
    }
  });
}

const deleteRo = async () => {
  await _this.volist.deleteRows(selectedRows);
  nextTick(()=>{
    _this.volist.refresh();
  })
};

const openTaskInfo = (record) => {
  let userId = cache.getUser().id;
  const roles = _this.$cache.getUser().roles;
  let flag = false
  if  (roles) {
    roles.forEach(function(item, index, array) {
      if (item.code === 'R0201' || item.code === 'R0105' || item.code === 'R0101' || item.code === 'R0109' || item.code === 'R0107' || item.code === 'R0406'
          || item.code === 'R0405' || item.code === 'R0403' || item.code === 'R0404' || item.code === 'R0402' || item.code === 'R0401' || item.code === 'R0106'
      ) flag = true
    })
  }

  _this.volist.invoke('getWorkflowProc', {id: record.id, flowType: record.flowType}).then((data) => {
      _this.$closeLoading()
      if (!data) {
        _this.$Message.error("获取创新项目管理申请流程出错！");
        return;
      }
      if (data.latestTasks && data.latestTasks.length > 0) {
        const task = data.latestTasks[0];
        const procInstId = data.procInstId;
        const procId = data.procId;
        if (userId === record.createdBy && 'presubmit' === record.processStatus) {
          // 发起岗位任务-打开处理
          _this.$flexTabs.open(`创新项目管理申请流程`, 'Pre/InnovaManager/InnovaManagerProcess', {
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
          _this.$flexTabs.open(`创新项目管理申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
            record: {
              procId: procId,
              objectNo: task.taskId,
            },
            contextPath: 'Pre'
            , preId: props.param.__id
          });
        }
      }
    }).catch((res) => {
      _this.$Message.error(res.message)
    })
};

const addInnovaApply = () => {
  _this.$openLoading()
  _this.volist.invoke('launch', {}).then((data) => {
    _this.$closeLoading()
    if (!data) {
      _this.$Message.error("发起创新项目管理申请流程出错！");
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];

      const procInstId = data.procInstId;
      if (task.taskDefKey === 'InnovaManager01') {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`创新项目管理申请流程`, 'Pre/InnovaManager/InnovaManagerProcess', {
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
        _this.$flexTabs.open(`创新项目管理申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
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
      title: '发起创新项目管理申请流程发生错误',
      content: e.message
    });
  })

};

const changeInnovaApply = ()=> {
  let selectedRows = _this.volist.getSelectedRows();
  if (!selectedRows || selectedRows.length == 0 || selectedRows.length > 1) {
    _this.$Message.error('请选中一条');
    return;
  }

  if (selectedRows[0].processStatus !== 'finished') {
    _this.$Message.error('仅可变更审批完成的记录');
    return;
  }
  _this.$openLoading()
  _this.volist.invoke('launchChange', {triggerId: selectedRows[0].id}).then((data) => {
    _this.$closeLoading()
    if (!data) {
      _this.$Message.error("发起创新项目管理变更申请流程出错！");
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];

      const procInstId = data.procInstId;
      if (task.taskDefKey === 'InnovaManagerChange01') {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`创新项目管理变更申请流程`, 'Pre/InnovaManagerChange/InnovaManagerChangeProcess', {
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
        _this.$flexTabs.open(`创新项目管理变更申请流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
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
      title: '发起创新项目管理变更申请流程发生错误',
      content: e.message
    });
  })

};

const queryInnovaOperList = () => {
  let selectedRows = _this.volist.getSelectedRows();
  if (!selectedRows || selectedRows.length == 0 || selectedRows.length > 1) {
    _this.$Message.error('请选中一条');
    return;
  }
  // _this.$flexTabs.open(`${'操作记录'}`, 'Pre/InnovaManager/InnovaOperList', {
  //   proNumber: selectedRows[0].proNumber
  // })
  const activeTabId = store.activeTabId
  _this.$openModal(<InnovaOperList proNumber={selectedRows[0].proNumber} preId={props.param.__id}  />, {
    defaultButton: false,
    title: "操作记录",
    width: '60%',
    getContainer: () => document.getElementById(activeTabId),
  });

};

const exportExcel = () => {
  // _this.volist.exportExcel(true, "创新项目管理" + '.xlsx');
  const allSelctedRows = _this.volist.getAllSelectedRows();
  if (allSelctedRows.length) {
    _this.volist.exportExcel(true, '创新项目管理'+'.xlsx', allSelctedRows,'ASYNC', undefined, undefined, 50000);
  } else {
    _this.volist.exportExcel(true, '创新项目管理'+'.xlsx',undefined,'ASYNC', undefined, undefined, 50000);
  }
}

const downloadTemplate = () => {
  _this.$rest.download('/innovadevelopmanager/downloadTemplate', 'get' ,{},{},{},'pre');
}


const render = () => {
  return (
    <div>
      <div>
        <DataTable dataFormId="innova-InnovaProManagerList"
          formReady={formReady}
          contextPath="pre"
          pageSize={20}
          selectionType="multiple"
          autoScroll={true}
        />
      </div>
    </div>
  );
};
</script>
