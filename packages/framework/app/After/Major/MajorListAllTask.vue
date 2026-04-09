<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, DataTable } from '@amix/components/src/index';
import { openCustDetailPage } from '@/hooks/useAfterApiHook'
import FollowDetail from './FollowDetail';

const _this = getCurrentInstance().proxy;

const props = defineProps({});

const state = reactive({});

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '跟进重大事项',
    type: 'primary',
    permissionCode: 'B498',
    onClick: startFollowMajorEventFlow
  }, {
    name: '导出',
    permissionCode: 'B162',
    onClick: handlerExport
  }]);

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
  // 跟进次数弹窗
  _this.voList.setColumnTemplate('followCount', (text, record, i) => {
    return <a onClick={() => { showFollowDetail(record) }}>{text}</a>
  })
  _this.voList.setColFixed(['taskNo', 'custName','taskStatus'], 'left')

}

const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate("taskNo", (text, record, i) => {
    return <a onClick={() => goToProcessPage(record)}>{text} </a>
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
}

const openEnterpriceReceiverModal = (record) => {
  openCustDetailPage(_this, record.custId);
}

const goToProcessPage = (record) => {

  getTaskId(record, () => {

    let url = ''
    if (record.approveStatus !== 'presubmit' || record.assignee !== _this.$cache.getUser().id) {
      url = 'Common/Workflow/TaskProcess/HistTaskPage'
    } else {
      url = 'After/Major/Detail/Processor/MajorEventApproveFlowProcessor'
    }
    _this.$flexTabs.open("重大事项审批流程", url, { record, indexRefresh: _this.voList.refresh, preId: _this.$param().__id })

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
const showFollowDetail = (record) => {
  const taskId = record.taskId;
  const modalTab = _this.$openModal(<FollowDetail />, {
    taskId,
    title: '重大事项跟进流程',
    width: '70%',
    modalClose: () => modalTab.close(),
  })
}

const modalFormReady = (voList) => {
  _this.modalList = voList;
}

// 跟进重大事项流程，也是走的发起重大事项流程
const startFollowMajorEventFlow = () => {
  const row = _this.voList.getSelectedRow();
  if (!row) {
    _this.$Message.error('请先选择一条数据');
  }
  // 拿到当前用户的数据
  const approveStatus = row.approveStatus;
  const taskStatus = row.taskStatus;
  if (taskStatus !== 'following') {
    _this.$Message.error('请选择跟进中的数据!');
    return;
  }
  if (!(row.createdBy === _this.$cache.getUser().id || row.projectManager === _this.$cache.getUser().id)) {
    _this.$Message.error('请选择本用户的数据进行跟进!');
    return;
  }
  if (approveStatus === 'presubmit' || approveStatus === 'approving' || approveStatus === 'returned') {
    _this.voList.invoke('getSponsor', { ...row }).then((res) => {
      if (res) {
        _this.$Message.error('已发起跟进流程(流程发起人:' + res + '),请勿重复发起！');
      }
    })
    return;
  }
  _this.voList.invoke("startFollowMajorEventProgress", {
    ...row
  }).then((res) => {
    _this.$flexTabs.open("重大事项审批流程", "After/Major/Detail/Processor/MajorEventApproveFlowProcessor", {
      record: res,
      preId: _this.$param().__id
    });
  }).catch(err => {
    _this.$Message.error(err.message);
  });
};

const handlerExport = () => {
  _this.voList.exportExcel(true, '重大事项-全部任务' + _this.$dayjs(new Date()).format('YYYYMMDDHHmmss') + '.xlsx');
}

const render = () => {
  return (<DataTable
    dataFormId="major-MajorListAllTask"
    formReady={formReady}
    dataReady={dataReady}
    contextPath="after"
    pageSize={20}
    autoScroll={true}
  />)
}
</script>
