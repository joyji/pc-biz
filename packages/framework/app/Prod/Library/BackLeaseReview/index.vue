<template>
  <component :is="_render"></component>
</template>

<script lang="jsx" setup>
import {onUnmounted} from "vue";
const { formatDate } = utils;
import {cache, utils} from '@amix/tools'
const props = defineProps(["param","readly","dataType"])
const state = reactive({
});
const user = cache.getUser();
let _this  = getCurrentInstance().proxy
let insThis = {}
const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: "新增",
      type: "primary",
      icon: "Icon-Form-Add-Nomal",
      permissionCode: 'D330',
      onClick: newAdd,
    },    {
      name: "修改",
      type: "primary",
      icon: "Icon-Form-Add-Nomal",
      permissionCode: 'D331',
      onClick: updated,
    },    {
      name: "变更",
      type: "primary",
      icon: "Icon-Form-Add-Nomal",
      permissionCode: 'D332',
      onClick: changed,
    },
    {
      name: "删除",
      type: "primary",
      selectBind: true,
      icon: "gy-delete",
      permissionCode: 'D333',
      onClick: deleteItem,
    }
  ]);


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
const updated = () => {
  const row = insThis.voList.getSelectedRow();
  if (!row || row.approvalStatus !== "presubmit") {
    _this.$Message.error("请选择一条流程状态为待提交的进行修改。");
    return;
  }
  //当前用户Id
  let userId = cache.getUser().id;
  //判断是否为创建人
  //
  if (row.createdBy !== userId) {
    _this.$Message.error("请选择一条流程发起人为自己的进行修改。");
    return;
  }
  openEditView(row);
}
const changed = () => {

  const row = insThis.voList.getSelectedRow();
  if (!row || row.approvalStatus !== "finished") {
    _this.$Message.error("请选择一条流程状态为审批通过的流程进行变更。");
    return;
  }
  //当前用户Id
  let userId = cache.getUser().id;
  //判断是否为创建人
  //
  if (row.createdBy !== userId) {
    _this.$Message.error("请选择一条流程发起人为自己的进行变更。");
    return;
  }


  if (insThis.voList.getData().length > 0) {
    const firstCurrCreatRow = insThis.voList
        .getData()
        .find((item) => item.createdBy === user.id && item.originId === row.id && item.approvalStatus === 'presubmit' && item.dataStatus === 'change');
    if (firstCurrCreatRow) {
      //打开这一条
      openEditView(firstCurrCreatRow);
      return;

    }
  }

  insThis.voList.invoke("startChangeWorkFLow", {data : row}).then((data) => {
    if (data && data.taskId) {
      _this.$flexTabs.open(
          "回租租赁物审核变更流程",
          "Prod/Library/BackLeaseReview/Processor/BackLeaseReviewChangeProcessor",
          {
            _tabLeaveConfirm: true,
            record: {
              taskId: data.taskId,
            },
          }
      );
      insThis.voList.refresh();
    }
  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}
const newAdd = () => {

  insThis.voList.refresh().then(() => {
  insThis.voList.invoke("startApplyWorkFLow", {}).then((data) => {
    if (data && data.taskId) {
      _this.$flexTabs.open(
          "回租租赁物审核申请流程",
          "Prod/Library/BackLeaseReview/Processor/BackLeaseReviewApplyProcessor",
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
      .invoke("getTaskId", {id: row.id,dataStatus : row.dataStatus})
      .then((data) => {
        if (data && data.taskId) {
          if (data.type ==='todo'){
            if (row.dataStatus  === 'apply'){
              _this.$flexTabs.open(
                  "回租租赁物审核申请流程",
                  "Prod/Library/BackLeaseReview/Processor/BackLeaseReviewApplyProcessor",
                  {
                    _tabLeaveConfirm: true,
                    record: {
                      taskId: data.taskId,
                    },
                  }
              );
            }else {
              _this.$flexTabs.open(
                  "回租租赁物审核变更流程",
                  "Prod/Library/BackLeaseReview/Processor/BackLeaseReviewChangeProcessor",
                  {
                    _tabLeaveConfirm: true,
                    record: {
                      taskId: data.taskId,
                    },
                  }
              );
            }
          }else {
            if (row.dataStatus  === 'apply'){
              _this.$flexTabs.open('回租租赁物审核申请流程', 'Common/Workflow/TaskProcess/HistTaskPage', {
                record: {
                  procDefKey: "BackLeaseReviewApply",
                  taskId: data.taskId
                },
                //      preId: props.param.__id,
                contextPath: "BackLeaseReviewApplyProcessor"
              })
            }else {
              _this.$flexTabs.open('回租租赁物审核申请流程', 'Common/Workflow/TaskProcess/HistTaskPage', {
                record: {
                  procDefKey: "BackLeaseReviewChange",
                  taskId: data.taskId
                },
                //      preId: props.param.__id,
                contextPath: "BackLeaseReviewChangeProcessor"
              })
            }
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
    _this.$Message.error("请选择一条流程状态为待提交的进行删除。");
    return;
  }
  //当前用户Id
  let userId = cache.getUser().id;
  //判断是否为创建人
  //
  if (row.createdBy !== userId) {
    _this.$Message.error("请选择一条流程发起人为自己的进行删除。");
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

const _render = () => {
  return (
      <DataTable
          dataFormId="backleaser-BackLeaseReviewList"
          formReady={formReady}
          dataReady={dataReady}
          autoScroll={true}
          params={{dataType:props.dataType}}
          pageSize={20}
          contextPath={"prod"}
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