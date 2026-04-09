<template>
  <component :is="_renderInterestRateProfile"/>
</template>

<script lang="jsx" setup>
import DirectLeaseFormalBackProj from './DirectLeaseFormalBackProj.vue'
import BackEquipmentProj from './BackEquipmentProj.vue'
import {Tabs} from "@amix/components"
import {openDetector} from '@/pages/detectprocessor'
import {cache} from '@amix/tools'
import WorkflowProcessorConfig from "../../../../appframe/Common/Workflow/Processor.json";
import {onUnmounted} from "vue";

const props = defineProps(["param"])
const state = reactive({});
const _this = getCurrentInstance().proxy;

let insThis = {}
const TabPane = Tabs.TabPane;

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

/**
 * 表格源数据（表头信息）加载完成后，调用
 * @param voList
 */
const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.addButton([{
    name: '合同出具',
    type: 'primary',
    selectBind: true,
    onClick: ()=>issuance()
  }])
}

/**
 * 合同出具
 */
onMounted(()=>{
  if(props.param&&props.param.record){
    _this.$flexTabs.replace({
        url:props.param.__pathname,
        __id:props.param.__id,
        __name:props.param.__name,
        param:{
          record:''
        },
      })
    // _this.$flexTabs.refresh(props.param.__id,{record:''})
    issuance(props.param.record)
  }
})
const issuance = (record) => {
  const row = record||insThis.volist.getSelectedRow();
  const cb = () => {
    // （1）选择项目弹框-直租及形回
    // 有形动产内贸直租/有形动产外贸直租/不动产直租/有形动产形回/有形动产形回-有票/有形动产形回-无票
    // DIRECT_LEASE_MOV_EXT	直租（有形动产）-外贸
    // DIRECT_LEASE_IMMOV	直租（不动产）
    // DIRECT_LEASE_MOV_DOM	直租（有形动产）-内贸
    // FORMAL_BACK_LEASE_INVOICE	形回（有形动产）-有票
    // FORMAL_BACK_LEASE_NON_INVOICE	形回（有形动产）-无票
    if (["DIRECT_LEASE_MOV_DOM", "DIRECT_LEASE_MOV_EXT", "DIRECT_LEASE_IMMOV", "FORMAL_BACK_LEASE_INVOICE", "FORMAL_BACK_LEASE_NON_INVOICE"].includes(row.bizType)) {
      _this.$openModal(<DirectLeaseFormalBackProj param={{projManageId: row.projManageId, projNo: row.projNo}}/>, {
        title: "合同出具",
        defaultButton: true,
        onOk: (modal, component, btn) => {
          btn.setDisabled(true)
          component.openContractIssuanceProcess(()=>modal.close())
        },
      })
    } else if (["BACK_LEASE_MOV", "BACK_LEASE_IMMOV", "BACK_OF_NEW_LEASE_MOV"].includes(row.bizType)) {
      // 新品回/有形动产回租/不动产回租
      // BACK_LEASE_IMMOV	回租（不动产）
      // BACK_LEASE_MOV	回租（有形动产）
      // BACK_OF_NEW_LEASE_MOV	新品回（有形动产）
      _this.$rest.get(`/contractIssue/getEquipCount/${row.projManageId}/proj`, { contextPath: 'mid' }, undefined, "mid")
        .then(res => {
          if (res.data > 0) {
            // hasEquipment 有租赁物，0 无，1有
            // （2）选择项目弹框-纯回-有租赁物
            _this.$openModal(<BackEquipmentProj param={{ projManageId: row.projManageId }} />, {
              title: "合同出具",
              defaultButton: true,
              onOk: (modal, component, btn) => {
                btn.setDisabled(true)
                component.openContractIssuanceProcess(() => modal.close())
              },
            })
          } else {
            // （3）选择项目弹框-纯回-无租赁物
            _this.$openModal(<BackEquipmentProj param={{ projManageId: row.projManageId, noEquipment: true }} />, {
              title: "合同出具",
              defaultButton: true,
              onOk: (modal, component, btn) => {
                btn.setDisabled(true)
                component.openContractIssuanceProcess(() => modal.close())
              },
            })
          }
        })
        .catch(err => {
          _this.$Message.error(err.message);
        })
    } else {
      _this.$Message.error("未知项目业务类型");
    }
  };
  cb();
}

const tableRefresh = () => {
  insThis.voList.refresh && insThis.voList.refresh()
}

/**
 * 删除
 */
const removeApply = () => {
  const row = insThis.processorList.getSelectedRow();
  if (row.approveStatus !== 'Presubmit') {
    _this.$Message.error("只能选择待提交的数据进行操作。");
    return
  }
  _this.$Modal.confirm({
    title: '提示',
    content: '是否确定删除？',
    onOk: () => {
      _this.$rest.post("/contractIssue/abolishContractIssueFlow", {
        'contractApplyId': row.contractApplyId
      },undefined,"mid").then(result => {
        if (result) {
          insThis.processorList.refresh();
          _this.$Message.success("删除成功");
        }
      }).catch(e => {
        _this.$Message.error("删除失败");
      });
    }
  });
}

const onTabChange = (key) => {
  if (key === '1') {
    state.rateType = 'PBOCLoan'
  } else {
    state.rateType = 'LPR'
  }
}

const dataReady = (dlist) => {
  insThis.volist = dlist;
}

const inProcessorFormReady = (voList) => {
  const projNameFunction = {
    code: "projNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickProjName(record)}>{text}</a>
      )
    }
  }
  const contractNoFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickContractNo(record)}>{text}</a>
      )
    }
  }

  const procIdFunction = {
    code: "procId",
    cb: (text, record, i) => {
      return (
          <a onClick={() => toDetail(record,'notTodo')}>{text}</a>
      )
    }
  }

  voList.setColumnTemplate(procIdFunction.code, procIdFunction.cb);
  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  voList.setColumnTemplate(contractNoFunction.code, contractNoFunction.cb);

}

const  processorReady = (voList) => {
  insThis.processorList = voList
  const projNameFunction = {
    code: "projNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickProjName(record)}>{text}</a>
      )
    }
  }
  const contractNoFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickContractNo(record)}>{text}</a>
      )
    }
  }
  const procIdFunction = {
    code: "procId",
    cb: (text, record, i) => {
      return (
          <a onClick={() => toDetail(record,'todo')}>{text}</a>
      )
    }
  }

  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  voList.setColumnTemplate(contractNoFunction.code, contractNoFunction.cb);
  voList.setColumnTemplate(procIdFunction.code, procIdFunction.cb);
  voList.addButton([
    {
    name: '修改',
    type: 'primary',
    selectBind: true,
    onClick: ()=>openApplyDetail()
    },
    {
    name: '删除',
    type: 'primary',
    selectBind: true,
    onClick: removeApply
  }])
}

const clickProjName = (record) => {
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

const toDetail = (record,viewType) => {
  openTodoEditor(record)
}
const openTodoTask = async(taskId,taskDefKey,procDefKey) =>{
  let objectNo = taskId;
  let todoType = 'flow';
  let userId = cache.getUser().id;
  await tableRefresh()
  //判断跳转路径
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];

  _this.$flexTabs.open(`合同出具`, processor, {
    // insThis.$flexTabs.open(`项目授信变更流程`, 'Pre/Credit/ManageCredit/ProjAudit/ProjCredit/ProjModifyProcessor', {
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
            openApplyDetail(record)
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
  _this.$flexTabs.open(`合同出具流程`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record:{taskId:record.taskId},
    preId: _this.$param().__id,
    contextPath:contextPath,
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

const openApplyDetail = (data) => {
  const record = data||insThis.processorList.getSelectedRow();
  _this.$rest
      .get("/contractIssue/getTaskKeyByObjectId", {
        contractApplyId: record.contractApplyId
      },undefined,"mid")
      .then((res) => {
        const data = res.data;
        const recordParam = {
          taskId: data.processorTaskId,
          contractApplyId: record.contractApplyId,
          contractId: data.contractId,
          objectNo: data.processorTaskId,
          procInstId: data.processorId,
          procId: data.processorId,
          pageParam: data.pageParam,
          taskDefKey: data.taskDefKey,
        };
        if (!data.isHist) {
          _this.$flexTabs.open(
              "合同出具审批流",
              "Mid/Contract/Issue/ContractIssueApplyProcessor",
              {
                record: recordParam,
              }
          );
        } else {
          _this.$Message.warn('当前流程非在途，请刷新页面');
        }
      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}

const _renderInterestRateProfile = () => {
  return (
      <Tabs defaultActiveKey="1" onTabsChange={onTabChange}>
        <TabPane tab="待发起项目" key="1">
          <DataTable
              dataFormId="contractissue-ContractIssuanceWaitApplyList"
              formReady={formReady}
              contextPath="mid"
              dataReady={dataReady}
              autoScroll={true}
              enableTotal
              pageSize={20}
          />
        </TabPane>
        <TabPane tab="已发起合同" key="3">
          <Tabs>
            <TabPane tab="待处理" key="4">
              <DataTable
                  dataFormId="contractissue-ContractIssuanceAllApplyList"
                  formReady={processorReady}
                  contextPath="mid"
                  params={{
                    approveStatus: 'Presubmit,Backtrack',
                    contractApplyType: 'ContractIssue',
                    viewType: 'todo'
                  }}
                  enableTotal
                  autoScroll={true}
                  pageSize={20}
              />
            </TabPane>
            <TabPane tab="审批中" key="5">
              <DataTable
                  dataFormId="contractissue-ContractIssuanceAllApplyList"
                  formReady={inProcessorFormReady}
                  contextPath="mid"
                  params={{
                    approveStatus: 'Approving',
                    contractApplyType: 'ContractIssue'
                  }}
                  enableTotal
                  autoScroll={true}
                  pageSize={20}
              />
            </TabPane>
            <TabPane tab="全部任务" key="6">
              <DataTable
                  dataFormId="contractissue-ContractIssuanceAllApplyList"
                  formReady={inProcessorFormReady}
                  contextPath="mid"
                  params={{
                    approveStatus: 'Presubmit,Approving,Finished,Backtrack',
                    contractApplyType: 'ContractIssue'
                  }}
                  enableTotal
                  autoScroll={true}
                  pageSize={20}
              />
            </TabPane>
          </Tabs>
        </TabPane>
      </Tabs>
  )
}
</script>
<style lang="less">

</style>
