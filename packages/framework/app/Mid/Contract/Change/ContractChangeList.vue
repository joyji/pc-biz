<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import ContractChooseList from './../Sign/ContractChooseList.vue';
import {Detector,Button} from '@amix/components'
import {openDetector} from '@/pages/detectprocessor'
import WorkflowProcessorConfig from "../../../../appframe/Common/Workflow/Processor.json";
import {cache} from '@amix/tools';

let _this  = getCurrentInstance().proxy
const props = defineProps({
  approveStatus: String,
  contractApplyType: String,
  viewtype:String,
  buttonShow: String,
  param:Object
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
        name: '发起合同变更',
        type:'primary',
        onClick: changeApply
      }, {
        name: '删除',
        onClick: removeApply,
        selectBind:true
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

const changeApply = () => {
  _this.modal =_this.$openModal(<ContractChooseList contractStatus="PreSign,SignFail,Sign" close={()=>_this.modal.close()}/>, {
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
        code:'StartContractChangeApply',
        params:{
          'contractApplyId': row.contractApplyId,
          'projManageId': row.projManageId
        },
        customEvent: [
          {
            code: '黑名单校验',
            element: <Button type="primary" onclick={remove}>黑名单移除</Button>
          }
        ]
      }
      let detectorModal = openDetector(_params,()=>{
        component.addContractChangeApply(err => {
          if (err) {
            btn.setLoading(false);
            _this.$Message.error(err.message);
          }
        }).then(data => {
          modal.close();
          detectorModal.close();
          const record = {
            taskId: data.data.taskId,
            taskDefKey:data.data.taskDefKey
          };
          _this.$flexTabs.open(data.data.taskSummary, 'Mid/Contract/Change/ContractChangeApplyProcessor', {
            record,
            preId: props.param.__id
          });
        });
        tableRefresh && tableRefresh();
      })
    },
    onCancel: () => {
    }
  });
}

const remove = () =>{

}

const removeApply = () => {
  const row = _this.volist.getSelectedRow();
  if(row.approveStatus !== 'Presubmit'){
    _this.$Message.error("只能选择待提交的数据进行操作。");
    return
  }
  _this.$Modal.confirm({
    title: '提示',
    content: '是否确定删除？',
    onOk: () => {
      _this.$rest.post("/contractChange/abolishContractChangeFlow", {
        'contractApplyId': row.contractApplyId
      },undefined,"mid").then(result => {
        if (result) {
          _this.volist.refresh();
          _this.$Message.success("删除成功");
        }
      }).catch(e => {
        _this.$Message.error(e.message||"删除失败");
      });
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
  props.close && props.close()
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
  _this.$flexTabs.open(`合同变更`, processor, {
    // _this.$flexTabs.open(`项目授信变更流程`, 'Pre/Credit/ManageCredit/ProjAudit/ProjCredit/ProjModifyProcessor', {
    record:{taskId:taskId,objectNo:objectNo},
    preId: props.param.__id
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
  _this.$flexTabs.open(`合同变更`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record:{taskId:record.taskId},
    preId: props.param.__id,
    contextPath:contextPath,
  });

}

const render = () => {
  return (<DataTable
      dataFormId="contractsign-ContractApplyList"
      formReady={formReady}
      pageSize={20}
      contextPath="mid"
      autoScroll={true}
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
