<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractChooseList from './ContractChooseList.vue';
import {Detector,Button} from '@amix/components'
import {cache} from '@amix/tools'
import {openDetector} from '@/pages/detectprocessor'
import WorkflowProcessorConfig from "../../../../appframe/Common/Workflow/Processor.json";

let _this  = getCurrentInstance().proxy
const props = defineProps({
  approveStatus: String,
  contractApplyType: String,
  viewtype:String,
  buttonShow: String
})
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
  if(props.buttonShow === 'true'){
    volist.addButton([{
          name: '发起签约申请',
          onClick: signApply
        }]
    )
  }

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

const signApply = () => {
  _this.modal =_this.$openModal(<ContractChooseList contractStatus="PreSign,SignFail" close={()=>_this.modal.close()}/>, {
    title: '选择合同',
    width:'80%',
    defaultButton: true,
    onOk: (modal, component, btn) => {
      const row = component.getSelectedRow()
      if (!row) {
        _this.$Message.warn("请至少选择一条！");
        return;
      }

      let _params = {
        code:'StartContractSignApply',
        params:{'contractApplyId': row.contractApplyId,'projManageId':row.projManageId},
        customEvent: [
          {
            code: '黑名单校验',
            element: <Button type="primary" onclick={()=>remove(modal)}>黑名单移除</Button>
          }
        ]
      }
      _this.detectorModal = openDetector(_params,()=>{
        component.addContractSignApply(err => {
          if (err) {
            btn.setLoading(false);
          }
        }).then(data => {
          modal.close();
          _this.detectorModal.close();
          const record = {
            taskId: data.data.taskId
          };
          _this.$flexTabs.open('合同签约审批流', 'Mid/Contract/Sign/ContractSignApplyProcessor', {
            record,
          });
        }).catch((error) => {
          _this.$Message.error(error.message);
        });
        tableRefresh && tableRefresh();
      })
    },
    onCancel: () => {
    }
  });
}
const remove = (modal) =>{
  modal.close()
  _this.detectorModal.close();
  _this.$flexTabs.open('黑名单管理', 'Cust/CustomerMana/BlackList');
}
const tableRefresh = () => {
  _this.volist.refresh();
}

const clickProjName = (record) => {
  _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjCreditMainPage', {
    projManageId:record.projManageId,
    readOnly:true
  });
}

const clickContractNo = (record) => {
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


const toDetail = (record) => {
  if ('todo' == props.viewtype) {
    openTodoTask(record.taskId, record.taskDefKey,record.procDefKey);
  } else {
    openTodoEditor(record)
  }
}
const openTodoTask = async(taskId,taskDefKey,procDefKey) =>{
  let objectNo = taskId;
  let todoType = 'flow';
  let userId = cache.getUser().id;
  await tableRefresh()
  //判断跳转路径
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];

  _this.$flexTabs.open(`合同签约`, processor, {
    // _this.$flexTabs.open(`项目授信变更流程`, 'Pre/Credit/ManageCredit/ProjAudit/ProjCredit/ProjModifyProcessor', {
    record:{taskId:taskId,objectNo:objectNo},
    preId: _this.$param().__id
  });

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

const viewFlow = (record)=>{
  record.objectNo = record.taskId
  let processor = WorkflowProcessorConfig.find(item=>item.key===record.procDefKey)?.['processor'];
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  _this.$flexTabs.open(`合同签约`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record:{taskId:record.taskId},
    preId: _this.$param().__id,
    contextPath:contextPath,
  });

}


const render = () => {
  return (<DataTable
      dataFormId="contractsign-ContractApplyList"
      formReady={formReady}
      autoScroll={true}
      pageSize={20}
      contextPath="mid"
      enableTotal
      params={{
        approveStatus: props.approveStatus,
        contractApplyType: props.contractApplyType
      }}
  />)
}
</script>

<style lang="less">

</style>
