<template>
  <component :is='renderCreditList'/>
</template>
<script lang="jsx" setup>
import {DataTable, Modal, openModal, rest} from "@amix/components";
import CreditInfoAdd from '../CreditInfoAdd';


let _this  = getCurrentInstance().proxy
const dataReady = (dataList) => {
  _this.formList.setColumnTemplate('planName', (text, record, i) => {
    return (<a onClick={() => openDetail(record)}>{text}</a>);
  });
};
const formReady = (formList) => {

  _this.formList = formList;
  _this.formList.addButton([{
    name: langData.base.appframe.showCase.addBusiness,
    icon: 'Icon-Btn-Download-4',
    type: 'success',
    onClick: openInvestPlanInfoAdd
  }, {
    selectBind: true,
    name: langData.base.appframe.showCase.delete,
    icon: 'Icon-Btn-Download-4',
    onClick: deleteInvestPlan
  }]);
};
const openInvestPlanInfoAdd = (row) => {
  openModal(<CreditInfoAdd/>, {
    title: langData.base.appframe.showCase.addBusiness,
    defaultButton: true,
    onOk: (a, b) => {
      b.addSave((errors, values) => {
        if (!errors) {
          a.close();
        }
      });
    }
  });
};

const deleteInvestPlan = () => {
  const selectedRows = _this.formList.getSelectedRows();
  Modal.confirm({
    title: langData.base.appframe.showCase.deleteConfirm,
    content: langData.base.appframe.showCase.areYouSureToDeleteUnrecoverable,
    onOk: () => {
      deletePlan(selectedRows[0].planId);
    },
    onCancel: () => {

    },
  });
};

const deletePlan = (planId) => {
  const params = {
    planId,
  };

  rest.post("/investplan/deletePlan", {}, {
    data: _this.$utils.param(params, true),
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
      "X-Requested-With": "XMLHttpRequest"
    },
  }).then((data) => {
    _this.formList.refresh();
  }).catch((error) => {
    console.error(error);
    Modal.error({
      title: langData.base.appframe.showCase.businessDelete,
      content: langData.base.appframe.showCase.deleteBusinessError
    });
  });
};

const openDetail = (row) => {
  const planId = row.planId ? row.planId : null;
  rest.get("/showcase/WKFLCreditControllerDemo/workflowProc/planId/" + planId, {}).then((data) => {
    if (!data) {
      console.error(langData.base.appframe.showCase.getProcessInstanceError);
      return;
    }
    if (data.latestTasks && data.latestTasks.length > 0) {
      const task = data.latestTasks[0];
      if (task.taskDefKey === 'sponsor') {
        // 发起岗位任务-打开处理
        _this.$flexTabs.open(`${task.taskName}`, 'Common/Workflow/TaskList/TaskProcessPage', {
          record: {taskId: task.taskId},
          preId: this.props.param.__id
        });
        return;
      }
    }
    _this.$flexTabs.open(`${data.summary}`, 'Common/Workflow/ProcInstResource', {
      record: data,
      preId: this.props.param.__id
    });

  }).catch((error) => {
    console.error(error);
    Modal.error({
      title: langData.base.appframe.showCase.submitApplication,
      content: langData.base.appframe.showCase.submitApplicationError
    });
  });
};
const renderCreditList = () => {
  return (
      <DataTable
          dataFormId="demo-WKFLCreditList"
          params={{code: 'BeanPersonList'}}
          dataReady={dataReady}
          formReady={formReady}
      />
  );
}
</script>
