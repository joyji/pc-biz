<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, Tooltip } from '@amix/components/src/index';
import MajorCustomerListPicker from './MajorCustomerListPicker.vue';
import { openCustDetailPage } from '@/hooks/useAfterApiHook'
import FollowDetail from './FollowDetail'
const _this = getCurrentInstance().proxy;

const props = defineProps({ param: Object });
const state = reactive({});

const formReady = (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '新增重大事项',
    type: 'primary',
    permissionCode: 'B159',
    onClick: handlerAdd
  }, {
    name: '删除',
    type: 'primary',
    permissionCode: 'B160',
    onClick: handlerDelete
  }, {
    name: '导出',
    permissionCode: 'B161',
    onClick: handlerExport
  }
  ]);

  // 跟进次数弹窗
  _this.voList.setColumnTemplate('followCount', (text, record, i) => {
    return <a onClick={() => { showFollowDetail(record) }}>{text}</a>
  })

  _this.voList.setColumnTemplate('content', (text, record, i) => {
    return <Tooltip title={text} >
      <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
    </Tooltip>
  })

  _this.voList.setColumnTemplate('followContent', (text, record, i) => {
    return <Tooltip title={text} >
      <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
    </Tooltip>
  })

  _this.voList.setColumnTemplate('followUpPlan', (text, record, i) => {
    return <Tooltip title={text} >
      <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
    </Tooltip>
  })
  _this.voList.setColumnTemplate("taskNo", (text, record, i) => {
    return <a onClick={() => goToProcessPage(record)} >{text} </a>
  });

  _this.voList.setColumnTemplate("custName", (text, record, i) => {
    // 客户名称
    return (
      <a
        onClick={() =>
          openEnterpriceReceiverModal(record)
        }
      >
        {text}
      </a>
    );
  });
  _this.voList.setColFixed(['taskNo', 'custName','taskStatus'], 'left')
};

const openEnterpriceReceiverModal = (record) => {
  openCustDetailPage(_this, record.custId);
}


let modalTab;
const showFollowDetail = (record) => {
  const taskId = record.id;
  modalTab = _this.$openModal(<FollowDetail />, {
    taskId,
    title: '重大事项跟进流程',
    width: '70%',
    modalClose: () => modalTab.close(),
  })
}

const goToProcessPage=(record)=>{  
    
    getTaskId(record,()=>{

      let url=''
      debugger;
      if (record.approveStatus !== 'presubmit' || record.assignee !== _this.$cache.getUser().id) {
        url='Common/Workflow/TaskProcess/HistTaskPage'
      } else {
        url='After/Major/Detail/Processor/MajorEventApproveFlowProcessor'
      }
      _this.$flexTabs.open("重大事项审批流程", url, { record ,indexRefresh:_this.voList.refresh,preId: props.param.__id,readOnly:true })

    })

}

const getTaskId = (record, callback) => {
  _this.voList.invoke('getTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res.taskId;
      record.assignee = res.assignee;
      callback && callback(record);
    }
  })
}

const handlerAdd = () => {
  _this.$openModal(<MajorCustomerListPicker />, {
    defaultButton: true,
    title: '请选择客户',
    width: '70%',
    onOk: (modal, component) => {
      component.startMajorEventFlow((err, values) => {
        if (err) {
          Message.error("发起重大事项流程失败");
          return;
        }
        modal.close();

      });

    }
  })
}
// 可以删除首次跟进和待提交的任务
const handlerDelete = () => {
  const row = _this.voList.getSelectedRows();
  if (row.length !== 1) {
    return _this.$Message.info("请选择一条数据进行删除");
  }
  if (row[0].createdBy === 'system'||row[0].createdBy === 'SYSTEM') {
    _this.$Message.info("当前重大事项为系统自动生成，不支持手动删除!");
    return;
  }
  const userId = _this.$cache.getUser().id;
  if (row[0].createdBy !== userId) {
    _this.$Message.info("仅可删除本用户创建的数据!");
    return;
  }
  if (row[0].taskStatus !== 'presubmit') {
    _this.$Message.info("仅可删除待提交任务!");
    return;
  }
  Modal.confirm({
    title: '提示',
    content: '确定删除吗?',
    onOk: () => {
      const selected = _this.voList.getSelectedRows();
      _this.voList.deleteRows(selected);
    },
    onCancel: () => {
    }
  });
}

const handlerExport = () => {
  _this.voList.exportExcel(true, '重大事项-处理中' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
}

const render = () => {
  return (<DataTable
    dataFormId="major-MajorListInProcess"
    formReady={formReady}
    contextPath="after"
    autoScroll={true}
    pageSize={20}
  />)
}
</script>
