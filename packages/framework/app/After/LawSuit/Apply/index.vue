<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {Message} from "@amix/components";

const _this  = getCurrentInstance().proxy;
const props = defineProps(['param']);

const state = reactive({})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('no', (text, record, i) => {
    return <a onClick={() => viewDetail(record)}>{record.no}</a>;
  });
  _this.voList.setColumnTemplate('customerName', (text, record, i) => {
    return <a onClick={() => viewCust(record)}>{record.customerName}</a>;
  });
  _this.voList.addButton(
    [
      {
        name: "新增",
        type: "primary",
        onClick: add,
        permissionCode: "B435"
      },
      {
        name: "修改",
        type: "primary",
        onClick: update,
        permissionCode: "B436"
      },
      {
        name: "删除",
        type: "primary",
        onClick: del,
        permissionCode: "B437"
      }
    ]
  )
  _this.voList.setColumnTemplate('contractNo',(text)=>{
    if(!text){
      return '--'
    }
    if(text.split(',').length>1){
      return <Tooltip title={text}>{text.split(',').splice(0,1).join(',')+'...'}</Tooltip>
    }
    return text
  })
}

const viewDetail = (record) => {
  // 如果是待提交状态 则可编辑 否则只读
  if ((record.flowStatus === 'presubmit') && _this.$cache.getUser().name === record.createdBy) {
    _this.voList.invoke('update', {
      "lawsuitApplyId": record.lawsuitApplyId
    }).then((value) => {
      _this.$flexTabs.open('诉讼申请流程', 'After/LawSuit/Apply/ApplyProcessor', {
        record: {
          taskId: value.taskId,
          procInstId: value.proc_inst_id,
          procId: value.proc_id,
          lawsuitApplyId: value.lawsuitApplyId,
          op: 'update'
        }, preId: props.param.__id,
      });
    }).catch(e => {
      _this.$Message.error(e.message);
    })
  } else {
    _this.voList.invoke('detail', {
      "lawsuitApplyId": record.lawsuitApplyId
    }).then((value) => {
      _this.$flexTabs.open("诉讼申请流程", "Common/Workflow/TaskProcess/HistTaskPage", {
        record: {
          procId: value.proc_id,
          objectKey: "LawsuitApplyProcess",
          objectNo: value.taskId,
        },
        contextPath: 'After',
        preId: props.param.__id,
      })

    }).catch(e => {
      _this.$Message.error(e.message);
    })
  }
}

const viewCust = (record) => {
  _this.$rest.get('/cust/getCustTypeByCustId/' + record.customerId, {}, {}, 'after').then(res => {
    if (res.data) {
      // if ((!res.data.viewAuth || res.data.viewAuth !== 'Y')) {
      //   Message.error('不具备客户查看权！');
      //   return;
      // }
      if (res.data.custType === 'CUST_INFO_PERSON') {
        _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/Individual/IndividualInfo', {
          id: record.customerId,
          readOnly: true
        })
      } else if (res.data.custType === 'CUST_INFO_COMPANY') {
        _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
          id: record.customerId,
          authCheck: true,
          readOnly: true
        })
      }
    } else {
      // 处理异常
      Message.error('获取客户信息失败');
    }
  }).catch(error => {
    // 处理异常
    Message.error(error.message);
  })
}

const dataReady = (voList) => {
};

const add = () => {
  _this.$openLoading()
  _this.voList.invoke('launch', {
  }).then((value) => {
    _this.$closeLoading()
    _this.$flexTabs.open('诉讼申请流程', 'After/LawSuit/Apply/ApplyProcessor', {
      record: {
        taskId: value.taskId,
        procInstId: value.procInstId,
        procId: value.procId,
        lawsuitApplyId: value.lawsuitApplyId,
        op: 'update'
      }, preId: props.param.__id,
    });
  }).catch(e => {
    _this.$closeLoading()

    _this.$Message.error(e.message);
  })
}

const update = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {
    const lawsuitApplyId = selectedRows[0].lawsuitApplyId
    if (selectedRows[0].flowStatus !== 'presubmit' || selectedRows[0].createdBy !== _this.$cache.getUser().id) {
      _this.$Message.error("只能修改自己创建且审批状态为待提交的记录");
      return;
    }
    _this.$openLoading()
    _this.voList.invoke('update', {
      lawsuitApplyId
    }).then((value) => {
    _this.$closeLoading()

      _this.$flexTabs.open('诉讼申请流程', 'After/LawSuit/Apply/ApplyProcessor', {
        record: {
          taskId: value.taskId,
          procInstId: value.procInstId,
          procId: value.procId,
          lawsuitApplyId: value.lawsuitApplyId,
          op: 'update'
        }, preId: props.param.__id,
      });

    }).catch(e => {
    _this.$closeLoading()

      _this.$Message.error(e.message);
    })
  } else {
    _this.$Message.error("请选中一条记录");
  }
}
const del = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {
    const lawsuitApplyId = selectedRows[0].lawsuitApplyId
    if (selectedRows[0].flowStatus !== 'presubmit' || selectedRows[0].createdBy !== _this.$cache.getUser().id) {
      _this.$Message.error("只能删除自己创建且审批状态为待提交的记录");
      return;
    }
  }
  if (selectedRows.length === 1) {
    _this.$Modal.confirm({
      title: '删除提示',
      content: '是否确认删除',
      onOk: () => {
        _this.voList.deleteRows(selectedRows);
      },
      onCancel() {
      }
    })
  } else {
    _this.$Message.error('请选中一条记录');
  }
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitapply-list"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="sigle"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  )
}
</script>
