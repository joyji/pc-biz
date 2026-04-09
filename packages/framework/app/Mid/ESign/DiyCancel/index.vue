<template>
    <component :is='render'></component>
</template>
<script lang="jsx" setup>
  
  import { Modal, rest, Message } from '@amix/components/src/index'
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps({})
  
  const state = reactive({})
  
  onMounted(() => {
  })
  
  const formReady = async (voList) => {
  _this.voList = voList;
    voList.addButton([{
      name: '电签DIY撤销申请',
      onClick: handleStartDiyCancel,
      permissionCode: 'B113',
      type:'primary'
    }, {
      name: '删除',
      selectBind: true,
      onClick: handleDelete,
      permissionCode: 'B114',
      type:'primary'

    }]
  )
};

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
const handleShowDiyCancelApplyDetail = (record) => {
    if (!record.taskId) {
      Message.error('当前数据流程任务ID为空，请同步流程数据后重试。')
      return;
    }
    if (record.status === 'presubmit' && _this.$cache.getUser().id === record.applyer) {
      _this.$flexTabs.open('电签DIY流程发起', 'Mid/ESign/DiyCancel/DiyCancelApplyProcess', {
        record: { taskId: record.taskId },
        preId: _this.$param().__id
      });
    } else {
      _this.$flexTabs.open("电签DIY撤销流程-" + record.requestNo, "Common/Workflow/TaskProcess/HistTaskPage", {
        record: {
          taskId: record.taskId,
          objectKey: "DIY_CANCEL_APPLY",
          objectNo: record.taskId,
        },
        contextPath: 'Mid',
        preId: _this.$param().__id,
      })
    }
}

const handleStartDiyCancel = () => {
    _this.voList.invoke('apply', {
    }).then((value) => {
      _this.$flexTabs.open('电签DIY流程发起', 'Mid/ESign/DiyCancel/DiyCancelApplyProcess', {
        record: value,
        preId: _this.$param().__id
      });
    }).catch(e => {
      console.log('电签DIY流程发起发生错误', e);
      Message.error('电签DIY流程发起发生错误')
    });
}

const dataReady = (voList) => {
  _this.voList = voList;
  
  _this.voList.setColumnTemplate('requestNo', (text, record, i) => {
    return <div>
      <a onClick={() => handleShowDiyCancelApplyDetail(record)}>{text}</a>
    </div>;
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
      dataFormId="esign-DiyCancelList"
      autoScroll={true}
      contextPath="mid"
      pageSize={20}
      formReady={formReady}
      dataReady={dataReady}
  />)
  }
  </script>
  
  <style lang="less"> 
  
  </style>
  