<!--
 * @Author: xhan4
 * @Date: 2022-05-23 09:29:56
 * @LastEditTime: 2023-12-08 11:25:57
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: BatchJobExecutionDetail
-->
<template>
  <component :is='_renderProjCreditListInfo'></component>
</template>

<script setup lang="jsx">

import AddManageCreditInfo from './AddManageCreditInfo.vue'
import {cache} from '@amix/tools'
import WorkflowProcessorConfig from '../../../../../appframe/Common/Workflow/Processor.json'
import AddProjModify from './ProjModify/AddProjModify.vue'
import CancelCredit from './CancelCredit.vue'
import { nextTick, onMounted, reactive } from 'vue'

let _this  = getCurrentInstance().proxy;
const props = defineProps({
  params: Object,
  refresh: Function,
  viewtype:String,
  param:Object
})

const state = reactive({
  workType:'finish'
})

onMounted(()=>{
  if(props.param&&props.param.prodInfo){
    _this.$flexTabs.replace({
        url:props.param.__pathname,
        __id:props.param.__id,
        __name:props.param.__name,
        param:{
          prodInfo:''
        },
      })
      // _this.$flexTabs.refresh(props.param.__id,{prodInfo:''})
      openAddModal(null,'新增项目授信',props.param.prodInfo)
      
  }
})
const addManCredit = () => {
  openAddModal(null, '新增项目授信')
}

const openAddModal = (id, title,prodInfo) => {
  _this.$openModal(<AddManageCreditInfo prodInfo={prodInfo}/>, {
    // param:{productId:'productId',productName:'productName',},
    title,
    defaultButton: true,
    ...props,
    id,
    onOk: (modal, component) => {
      component.validate(error => {
        if (!error) {
          _this.$openLoading('加载中...', 2000)
          component.addSave((errors, values) => {
            const taskId = values.taskId;
            const taskDefKey = values.taskDefKey;
            if (!errors) {
              openTodoTask(taskId, taskDefKey,'manageCreditFlow1');
              modal.close()
              _this.$closeLoading()
            }
          })
        }
      })


    },
    refresh: tableRefresh
  })
}

const cancelCredit = ()=>{
  _this.$openModal(<CancelCredit />, {
    title:'新增项目撤销',
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCancelCredit((errors, values) => {
        const taskId = values.taskId;
        const taskDefKey = values.taskDefKey;
        if (!errors) {
          openCancelCreditTask(taskId,taskDefKey);
          modal.close()
        }
      })
    },
    refresh: tableRefresh
  })
}

const openCancelCreditTask = (taskId,taskDefKey) =>{
  let objectNo = taskId;
  _this.$flexTabs.open(`项目撤销流程`, 'Pre/Credit/ManageCredit/ProjAudit/CancelCreditProcessor', {
    record:{taskId:taskId,objectNo:objectNo},
    preId: _this.$param().__id
  });
}

const modifyProjCredit = ()=>{
  _this.$openModal(<AddProjModify />, {
    title:'新增项目变更',
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      _this.$openLoading('加载中...', 2000)
      component.saveAddProjModify((errors, values) => {
        const taskId = values.taskId;
        const taskDefKey = values.taskDefKey;
        if (!errors) {
          openTodoTask(taskId,taskDefKey,'ManageCreditModify');
          modal.close()

        }
        _this.$closeLoading()
      })
    },
    refresh: tableRefresh
  })

}


const tableRefresh = async() => {
  // await _this.$flexTabs.replace({
  //         url:props.param.__pathname,
  //         __id:props.param.__id,
  //         __name:props.param.__name,
  //         param:{
  //         prodInfo:undefined
  //         },
  //       })
  //  _this.$flexTabs.refresh(props.param.__id,{prodInfo:undefined})
}
const _getSelectedRows = () => {
    return _this.volist.getSelectedRows();
};

const openTodoTask = async(taskId,taskDefKey,procDefKey) =>{
  let objectNo = taskId;
  let todoType = 'flow';
  let userId = cache.getUser().id;
  await tableRefresh()
  //判断跳转路径
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];

    _this.$rest.get(`/workflow/query/workflowTask/${taskId}`, {}, {}, 'workflow').then(res=>{
      _this.$flexTabs.open(res.data.workflowProc.summary, processor, {
        record:{taskId:taskId,objectNo:objectNo},
        preId: _this.$param().__id
          ,workType:state.workType
      },taskId);
    })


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

const toDetail = (record) => {
  if(record.migrationFlag!=='Y'){
    if(record.taskId){
      if ('todo' == props.viewtype) {
        openTodoTask(record.taskId, record.taskDefKey,record.procDefKey);
      } else {
        openTodoEditor(record)
      }
    }else{
      _this.$Message.warn('任务尚未流转至当前节点，无法查阅详情！请待任务审批至当前节点后查阅。')
    }
  }else{
    _this.$Message.warn('迁移数据，不支持查看流程')
  }
  
}
const viewFlow = (record)=>{
  record.objectNo = record.taskId
    let processor = WorkflowProcessorConfig.find(item=>item.key===record.procDefKey)?.['processor'];
    let contextPath =''
    if(processor){
      contextPath = processor.split('/')[0]
    }
  _this.$rest.get(`/workflow/query/workflowTask/${record.taskId}`, {}, {}, 'workflow').then(res=>{
    _this.$flexTabs.open(res.data.workflowProc.summary, 'Common/Workflow/TaskProcess/HistTaskPage', {
      record:{taskId:record.taskId},
      preId: _this.$param().__id,
      contextPath:contextPath,
      workType:state.workType,
    },record.taskId);
  })

}
const formReady = (volist) => {
  _this.volist = volist

  if ('todo' == props.viewtype) {
    _this.volist.addButton([
      {
        name: '新增项目',
        type: 'primary',
        icon: 'Icon-Btn-Add-2',
        permissionCode: 'B87',
        onClick: addManCredit
      }, {
        name: '项目变更',
        type: 'primary',
        permissionCode: 'B88',
        onClick: modifyProjCredit
      }, {
        name: '删除',
        type: 'primary',
        permissionCode: 'B91',
        selectBind: rows => isBtnDisabled(rows),
        onClick: deleteManCredit
      }
      , {
        name: '项目撤销',
        type: 'primary',
        permissionCode: 'B89',
        onClick: cancelCredit
      // }, {
      //   name: '复议',
      //   type: 'primary',
      }, {
        name: '项目移交',
        selectBind: false,
        type: "secondary",
        permissionCode: 'B92',
        onClick: proPermissionTransfer
      }, {
        name: '项目分配',
        selectBind: false,
        type: "secondary",
        permissionCode: 'B93',
        onClick: proPermissionAllocation
      }, {
        name: '信审经办移交',
        type: 'secondary',
        permissionCode: 'B94',
        onClick: reviewPermissionTransfer
      }, {
        name: '信审经办分配',
        type: 'secondary',
        permissionCode: 'B95',
        onClick: reviewPermissionAllocation
      }
    ])
  }

  if ('todo' == props.viewtype) {
      state.workType = 'approval';
  }
  _this.volist.setColumnTemplate('procId', (text, record, i) => {
    return <a onClick={() => toDetail(record)}>{text}</a>;
  })

  _this.volist.setColumnTemplate('lesseeName', (text, record, i) => {
    return <a onClick={() => toCustDetail(record)}>{text}</a>;
  })
  _this.volist.setColFixed([ 'procId','objectType','projNo','lesseeName'], 'left')
}

const toCustDetail = (record)=> {
  _this.$flexTabs.open('客户详情','Cust/CustomerMana/EnterpriseList/EnterpriseInfo',{
    id :record.lesseeId,
    readOnly:true
  })
}

const dataReady = (volist) => {
  _this.volist = volist
  _this.volist.setColumnDict('objectType',_this.volist.getColumnDict('objectType').filter(item => 'PAY_APPLY_FLOW'!==item.code))
}
const isBtnDisabled = (rows) => {
  return rows.length < 1;
}
const deleteManCredit  = () =>{
  const rows = _this.volist.getSelectedRows();
  let flag = true;
  rows.forEach(row => {
    if (row.createdBy !== _this.$cache.getUser().id) {
      flag = false;
      _this.$Message.error('仅可删除本用户任务！')
      return
    }
    if (row.approvalStatus !== 'presubmit' || row.objectType !== 'PROJ_CREDIT'){
      flag = false;
      _this.$Message.error('仅可删除待提交状态任务！')
      return;
    }
  });
  if (flag) {
    _this.$Modal.confirm({
      title: '确认',
      content: '是否需要删除？',
      okText: '确定',
      cancelText: '取消',
      onOk: () => {
        _this.volist.deleteRows(rows).then((res) => {
          _this.$openLoading()
          setTimeout(() => {
            _this.$closeLoading()
            _this.$refresh()
          }, 5000)
        }).catch(()=>{
          _this.$closeLoading()
        });
      }
    })
  }
}


const addSave = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.info(langData.base.appframe.BatchJobConsole.saveFailed + err + '!')
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const proPermissionTransfer = () => {
  _this.$openLoading()
  _this.$rest.get(`/pro/permission/startProPermissionTransfer`).then((res) => {
    _this.$closeLoading()
    _this.$flexTabs.open('项目权限移交','Pre/Credit/ManageCredit/FlowPages/ProPermissionTransferProcessor',{
      record:res.record
    })
  }).catch(e=>{
    _this.$closeLoading()
    _this.$Message.error(e.message || '发起失败');
  })
}

const reviewPermissionTransfer = () => {
  _this.$openLoading()
  _this.$rest.get(`/pro/permission/startReviewPermissionTransfer`).then((res) => {
    _this.$closeLoading()
    _this.$flexTabs.open('信审经办移交','Pre/Credit/ManageCredit/FlowPages/CreditAuditTransferProcessor',{
      record:res.record
    })
  }).catch(e=>{
    _this.$closeLoading()
    _this.$Message.error(e.message || '发起失败');
  })
}

const reviewPermissionAllocation = () => {
  _this.$openLoading()
  _this.$rest.get(`/pro/permission/startReviewPermissionAllocation`).then((res) => {
    _this.$closeLoading()
    _this.$flexTabs.open('信审经办分配','Pre/Credit/ManageCredit/FlowPages/CreditAuditAllocationProcessor',{
      record:res.record
    })
  }).catch(e=>{
    _this.$closeLoading()
    _this.$Message.error(e.message || '发起失败');
  })
}

const proPermissionAllocation = () => {
  _this.$openLoading()
  _this.$rest.get(`/pro/permission/startProPermissionAllocation`).then((res) => {
    _this.$closeLoading()
    _this.$flexTabs.open('项目权限分配','Pre/Credit/ManageCredit/FlowPages/ProPermissionAllocationProcessor',{
      record:res.record
    })
  }).catch(e=>{
    _this.$closeLoading()
    _this.$Message.error(e.message || '发起失败');
  })
}

const _renderProjCreditListInfo = () => {
  return (
      <div>
        <DataTable
            dataFormId="credit-manageCreditlist"
            formReady={formReady}
            dataReady={dataReady}
            params={{viewtype:props.viewtype}}
            reading          
            autoScroll={true}
            pageSize={20}
            contextPath={'pre'}
            selectionType="multiple"
        />
      </div>
  )
}

</script>
<style lang='less'>

</style>
