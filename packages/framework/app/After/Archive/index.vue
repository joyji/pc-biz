<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractChooseList from './ContractChooseList.vue';
import WorkflowProcessorConfig from "../../../appframe/Common/Workflow/Processor.json";
import {cache} from '@amix/tools';

const  _this  = getCurrentInstance().proxy;
const props = defineProps({})

_this.projNameFunction = {
  code: "projName",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickProjName(record)}>{text}</a>
    )
  }
}
_this.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}
const formReady = (volist) => {
  _this.volist = volist;

  volist.addButton([{
        name: '发起合同归档',
        onClick: archiveApply,
        permissionCode: 'B108'
      },{
        name: '删除',
        selectBind: true,
        onClick: del,
        permissionCode: 'B109'
      }]
  )
  volist.addTemplate([
    <div><font color='red'>适用于未在主流程中上传的附件归档</font></div>
  ])

  const procIdFunction = {
    code: "procId",
    cb: (text, record, i) => {
      return (
          <a onClick={() => toDetail(record)}>{text}</a>
      )
    }
  }
  _this.volist.setColumnTemplate(procIdFunction.code, procIdFunction.cb);

  _this.volist.setColumnTemplate(_this.projNameFunction.code, _this.projNameFunction.cb);
  _this.volist.setColumnTemplate(_this.contractNoFunction.code, _this.contractNoFunction.cb);
};


const del = () => {
  const row = _this.volist.getSelectedRow();
  if (row.status !== 'Presubmit') {
    _this.$Message.error("非待提交状态，不可删除！");
    return;
  }
  
  _this.$Modal.confirm({
    title: "提示",
    content: "是否确定删除？",
    onOk: () => {
      _this.$rest.get('/contractArchive/delContractArchive?archiveApplyId=' + row.archiveApplyId, {}, null, 'after').then((res) => {
        if (res.data === true) {
          tableRefresh();
          _this.$Message.success('删除成功');
        }
      }).catch(error => {
        _this.$Message.error("删除失败：提交状态可能不满足或出现异常");
      })
    },
  });
};


const archiveApply = () => {
  _this.modal = _this.$openModal(<ContractChooseList close={()=>_this.modal.close()}/>, {
    title: '选择合同',
    width: '80%',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      const row = component.getSelectedRow()
      if (!row) {
        _this.$Message.warn("请至少选择一条！");
        return;
      }

      component.addContractArchiveApply(err => {
        if (err) {
          btn.setLoading(false);
        }
      }).then(data => {
        modal.close();
        const record = {
          taskId: data.data.taskId
        };
        _this.$flexTabs.open('合同归档审批流', 'After/Archive/ContractArchiveApplyProcessor', {
          record,
        });
        tableRefresh && tableRefresh();

      });
      
    },
    onCancel: () => {
    }
  });
}

const tableRefresh = () => {
  _this.volist.refresh();
}
// TODO 跳转项目台账
const clickProjName = (record) => {
  _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjCreditMainPage', {
    projManageId: record.projManageId,
    readOnly: true
  })
}

const clickContractNo = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: record.contractStage,
    contractId: record.contractId,
    supplierId: record.supplierId,
    projManageId: record.pmId,
    custName: record.custName,
    projNo: record.projNo,
  });
}

const toDetail = (record) => {
  openTodoEditor(record)
}

const openTodoEditor = (record) => {
  const taskId = record.taskId;
  const userId = cache.getUser().id;
  const tabs = _this.$flexTabs.getTabs();
  const taskArr = tabs.filter(fit => fit.param?.record?.taskId !== undefined);
  const defKey = record.procDefKey;

  if (taskArr.map(item => item.param.record.taskId).contains(taskId)) {
    let processorUrl = '';
    WorkflowProcessorConfig.forEach(element => {
      if (element.key && defKey === element.key) {
        processorUrl = element.processor;
      }
    });
    const tabsObj = tabs.filter(fit => fit.param?.record?.taskId === taskId)[0];
    if(tabsObj.url==processorUrl){
      _this.$flexTabs.open(tabsObj);
      return
    }
  }
  // 如果待办类型是流程
  _this.$rest.get(`/workflow/query/workflowTask/${taskId}`, {}, {}, 'workflow')
      .then((res) => {
        let data = {}
        if(res.code==='00000000'){
          data = res.data
        }else{
          return ;
        }
        if (data.finishTime) {
          viewFlow(record)
          return ;
        } else {
          if (data.owner !== null && data.owner == userId) {
            openTodoTask(record.taskId, record.taskDefKey,record.procDefKey)
          }else{
            viewFlow(record)
          }
        }
      });
};

const openTodoTask = async(taskId,taskDefKey,procDefKey) =>{
  let objectNo = taskId;
  let todoType = 'flow';
  let userId = cache.getUser().id;
  await tableRefresh()
  //判断跳转路径
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];

  _this.$flexTabs.open(`合同归档`, processor, {
    // _this.$flexTabs.open(`项目授信变更流程`, 'Pre/Credit/ManageCredit/ProjAudit/ProjCredit/ProjModifyProcessor', {
    record:{taskId:taskId,objectNo:objectNo},
    preId: _this.$param().__id
  });

}

const viewFlow = (record)=>{
  record.objectNo = record.taskId
  let processor = WorkflowProcessorConfig.find(item=>item.key===record.procDefKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  _this.$flexTabs.open(`合同归档`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record:{taskId:record.taskId},
    preId: _this.$param().__id,
    contextPath:contextPath,
  });

}

const render = () => {
  return (<DataTable
      dataFormId="contract-ContractArchiveList"
      formReady={formReady}
      pageSize={20}
      contextPath="After"
      autoScroll={true}
  />)
}
</script>

<style lang="less">

</style>
