<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
  
  import { Modal, rest, Message } from '@amix/components/src/index'
import { openCustDetailPage, openContractPage } from '@/hooks/useAfterApiHook'
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps({})
  
  const state = reactive({})
  
  onMounted(() => {
  })
  
  const formReady = async (voList) => {
  _this.voList = voList;
    voList.addButton([
      {
      name: '发起签约申请',
      type:'primary',
      permissionCode: 'B111',
      onClick: handleStartDiyApply
    }, 
    {
      name: '删除',
      selectBind: true,
      type:'primary',
      permissionCode: 'B112',
      onClick: handleDelete
    }]
  )
};

// 删除
const handleDelete = () => {
  const selectedRows = _this.voList.getSelectedRows();
  _this.$Modal.confirm({
    title: '删除确认',
    content: '是否确定删除？',
    onOk: () => {
      _this.voList.deleteRow(selectedRows[0]);
      _this.voList.refresh();
    }
  });
}

// 流程处理
const handleShowDiyApplyDetail = (record) => {
  if (!record.taskId) {
    Message.error('当前数据流程任务ID为空，请同步流程数据后重试。')
    return;
  }
  if (record.status === 'presubmit' && _this.$cache.getUser().id === record.applyer) {
    _this.$flexTabs.open('签约DIY流程发起', 'Mid/ESign/DiyApply/DiyApplyProcessor', {
      record: { taskId: record.taskId },
      preId: _this.$param().__id
    });
  } else {
    _this.$flexTabs.open("签约DIY流程", "Common/Workflow/TaskProcess/HistTaskPage", {
      record: {
        taskId: record.taskId,
        objectKey: "DIY_APPLY",
        objectNo: record.taskId,
      },
      contextPath: 'Mid',
      preId: _this.$param().__id,
    })
  }
}

const handleStartDiyApply = () => {
    _this.voList.invoke('apply', {
    }).then((value) => {
      _this.$flexTabs.open('签约DIY流程发起', 'Mid/ESign/DiyApply/DiyApplyProcessor', {
        record: {taskId: value},
        preId: _this.$param().__id
      });
    }).catch(e => {
      console.log('签约DIY流程发起发生错误', e);
      Message.error('签约DIY流程发起发生错误')
    });
}

const dataReady = (voList) => {
  _this.voList = voList;
  _this.voList.setColumnTemplate('requestNo', (text, record, i) => {
    return <div>
      <a onClick={() => handleShowDiyApplyDetail(record)}>{text}</a>
    </div>;
  });

  _this.voList.setColumnTemplate('keywordName', (text, record, i) => {
    if (record.background === 'CONTRACT') {
      return <div>
        <a onClick={() => openContractPage(_this, record.keywordCode, 'Y')}>{text}</a>
      </div>;
    } else if (record.background === 'CUST') {
      return <div>
        <a onClick={() => openCustDetailPage(_this, record.keywordCode, true)}>{text}</a>
      </div>;
    } else {
      return text;
    }
  });
  
  // 	是否前置审批流程
  _this.voList.setColumnTemplate('isPreFlow', (text, record, i) => {
    return text === 'Y' ? '是' : '否';
  });
};

const tableRefresh = () => {
  _this.voList.refresh();
};


  const render = () => {
    return (<DataTable
      dataFormId="esign-DiyApplyList"
      pageSize={20}
      autoScroll={true}
      formReady={formReady}
      dataReady={dataReady}
  />)
  }
  </script>
  
  <style lang="less"> 
  
  </style>
  