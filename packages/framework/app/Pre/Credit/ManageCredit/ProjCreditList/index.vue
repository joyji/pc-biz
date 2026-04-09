<template>
  <component :is='_renderProjCreditList'></component>
</template>

<script lang="jsx" setup>
import {cache, utils} from '@amix/tools'
import WorkflowProcessorConfig from "../../../../../appframe/Common/Workflow/Processor.json";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
})

const state = reactive({
  queryTotalCount : 0
})

const goDetail=(record)=>{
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
}

const formReady = (voList) => {
  insThis.voList = voList;
  const roles = cache.getUser().roles;
  let hasRoles = roles.filter(item => ['R0405'].includes(item.code)).length;
  if (hasRoles > 0){
    insThis.voList.addButton([
      {
        type: 'primary',
        name: '申请查看权限',
        onClick: () => projectLedgerAccess(),
      }
    ]);
  }

  insThis.voList.setColumnTemplate("projNo", (text, record, index) => {
      return (
          <a onClick={() =>goDetail(record)}>{text}</a>
      )
  });

  insThis.voList.setColumnTemplate("subStatus", (text, record, index) => {
    return (
        <a onClick={() =>goCreditDetail(record)}>{text}</a>
    )
  });

  insThis.voList.setColumnWidth(['subStatus'],'70px');
  insThis.voList.setColFixed(["projNo","lesseeName"], 'left');
}

const projectLedgerAccess = () => {

  insThis.voList.refresh().then(() => {
    insThis.voList.invoke("checkPreSubmit", {}).then((data) => {
      if (data) {
        openEditView(data);
      } else {
        insThis.voList.invoke("startWorkFLow", {}).then((data) => {
          if (data && data.taskId) {
            _this.$flexTabs.open(
                "查询权限申请",
                "Pre/Credit/ManageCredit/ProjCreditList/ProjectLedgerAccessApplyProcessor",
                {
                  // _tabLeaveConfirm: true,
                  record: {
                    taskId: data.taskId,
                  },
                }
            );
            // insThis.voList.refresh();
          }
        });
      }
    });
  });
}

const openEditView = (row) => {
  insThis.voList
      .invoke("getTaskId", {id: row.id})
      .then((data) => {
        if (data && data.taskId) {
          _this.$flexTabs.open(
              "查询权限申请",
              "Pre/Credit/ManageCredit/ProjCreditList/ProjectLedgerAccessApplyProcessor",
              {
                // _tabLeaveConfirm: true,
                record: {
                  taskId: data.taskId,
                },
              }
          );
        }
      })
      .catch((error) => {
        _this.$Message.error(error.message);
      });

}

const goCreditDetail=(record)=>{
  insThis.voList.invoke('goCreditDetail',record).then((res) => {
    if (res) {
      _this.$flexTabs.open(`流程详情`, 'Common/Workflow/TaskProcess/HistTaskPage', {
        record:{taskId:res},
        preId: _this.$param().__id,
        contextPath:'pre',
      });
    }
  })
}

const dataReady = (voList) => {
  insThis.voList = voList;

  let current = insThis.voList.getPagination().current;
  //只有第一页的时候才显示
  if(current === 1){
    insThis.voList.setTableFooter(bodyData => {
      const totalSummarizes = bodyData?.totalSummarizes;
      state.queryTotalCount = totalSummarizes?.queryTotalCount === null ? 0 :  totalSummarizes?.queryTotalCount;
      return null;
    });
    if (state.queryTotalCount > 0){
      _this.$Message.info("已查询到系统中"+state.queryTotalCount+"条数据 ，请点击【申请查看权限】按钮进行权限申请");
      state.queryTotalCount = 0;
    }
  }
};


const deleteProjCreditList = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _renderProjCreditList = () => {
  return (
    <DataTable
      dataFormId="credit-ProjCreditList"
      formReady={formReady}
      dataReady={dataReady}
      params={{}}
      contextPath={'pre'}
      autoScroll={true}
      simpleTable={true}
      pageSize={20}
      distinctAutoSearch={true}
    />
  )
}
</script>
<style lang='less'></style>