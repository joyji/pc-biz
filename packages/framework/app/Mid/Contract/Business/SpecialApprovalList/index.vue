<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import {onUnmounted} from "vue";
const { formatDate } = utils;
import {cache, utils} from '@amix/tools'
import WorkflowProcessorConfig from "../../../../../appframe/Common/Workflow/Processor.json";
const props = defineProps(["param","readly","dataType"])
const state = reactive({
  readly : 'true'
});
const user = cache.getUser();
let _this  = getCurrentInstance().proxy
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
  if (props.readly ==='false'){
    state.readly = props.readly;
  }
  if (state.readly !=='false' ){
    insThis.voList.addButton([
      {
        name: "新增",
        type: "primary",
        icon: "Icon-Form-Add-Nomal",
        permissionCode: 'D310',
        onClick: newAdd,
      },
      {
        name: "删除",
        type: "primary",
        selectBind: true,
        icon: "gy-delete",
        permissionCode: 'D311',
        onClick: deleteItem,
      },
      {
        name: "导出",
        icon: "Icon-Btn-Download-4",
        permissionCode: 'D312',
        onClick: handleExport,
      }
    ]);
  }


  insThis.voList.setColumnTemplate("procId", (text, record, i) => {
    return <a onClick={() => openEditView(record)}>{text}</a>;
  });

};
const dataReady = (voList) => {
  insThis.voList = voList;

};

const getSelectRows = () => {
  return insThis.voList.getSelectedRows();
}
const newAdd = () => {

  insThis.voList.refresh().then(() => {
    //判断第一条数据创建人为自己、非变更数据且为待提交状态
    if (insThis.voList.getData().length > 0) {
      const firstCurrCreatRow = insThis.voList
          .getData()
          .find((item) => item.createdBy === user.id && item.approvalStatus === 'presubmit');
      if (firstCurrCreatRow) {
        //判断版本是否为空或者0
        if (firstCurrCreatRow.reversion === 0 || !firstCurrCreatRow.reversion) {
          //打开这一条
          openEditView(firstCurrCreatRow);
          return;
        }
      }
    }

    insThis.voList.invoke("startWorkFLow", {}).then((data) => {
      if (data && data.taskId) {
        _this.$flexTabs.open(
            "商务特批流程详情",
            "Mid/Contract/Business/SpecialApprovalList/SpecialApprovalApplyProcessor",
            {
              _tabLeaveConfirm: true,
              record: {
                taskId: data.taskId,
              },
            }
        );
        insThis.voList.refresh();
      }
    });
  });
}

const openEditView = (row) =>{
  insThis.voList
      .invoke("getTaskId", {id: row.id})
      .then((data) => {
        if (data && data.taskId) {
          if (data.type ==='todo'){
            _this.$flexTabs.open(
                "商务特批流程详情",
                "Mid/Contract/Business/SpecialApprovalList/SpecialApprovalApplyProcessor",
                {
                  _tabLeaveConfirm: true,
                  record: {
                    taskId: data.taskId,
                  },
                }
            );
          }else {
            _this.$flexTabs.open(`${"商务事项特批流程-"+row.contractNo}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
              record: {
                procDefKey: "BusSpecialApprovalFlow",
                taskId: data.taskId
              },
        //      preId: props.param.__id,
              contextPath: "SpecialApprovalApplyProcessor"
            })
          }

        }
      })
      .catch((error) => {
        _this.$Message.error(error.message);
      });

}

const deleteItem = () => {
  const row = insThis.voList.getSelectedRow();
  if (!row || row.approvalStatus !== "presubmit") {
    _this.$Message.error("仅待提交状态允许删除！");
    return;
  }
  //当前用户Id
  let userId = cache.getUser().id;
  //判断是否为创建人
  //
  if (row.createdBy !== userId) {
    _this.$Message.error("仅允许删除自己创建的任务！");
    return;
  }
  _this.$Modal.confirm({
    title: "删除确认",
    content: "是否确定删除？",
    onOk: () => {
      insThis.voList.invoke("deleteData", {id:row.id}).then((res) => {
        _this.$Message.info("删除成功");
        insThis.voList.refresh();
      }).catch((error) => {
        _this.$Message.error(error.message);

      });
    },
    onCancel() {
    }
  });
}

const handleExport = () => {
  const dateStr = formatDate(new Date(), 'yyyy-MM-dd');
  insThis.voList.exportExcel(true,'商务事项特批'+dateStr);
};

const _render = () => {
  return (
      <DataTable
          dataFormId="business-BusSpecialApprovalList"
          formReady={formReady}
          dataReady={dataReady}
          autoScroll={true}
          params={{dataType:props.dataType}}
          pageSize={20}
          contextPath={"mid"}
          showToolTip={false}
      />
  );
};

defineExpose({
  // 暴露方法供父组件调用
  getSelectRows
})
</script>
<style lang="less"></style>