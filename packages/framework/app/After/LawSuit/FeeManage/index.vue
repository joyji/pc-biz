<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('feeNo',(text)=>{
    if(!text){
      return '--'
    }
    if(text.split(',').length>1){
      return <Tooltip title={text}>{text.split(',').splice(0,1).join(',')+'...'}</Tooltip>
    }
    return text
  })
  _this.voList.setColumnTemplate('no', (text, record, i) => {
    return <a onClick={() => viewDetail(record)}>{record.no}</a>;
  });
  _this.voList.addButton(
    [
      {
        name: '发起支付申请',
        type: "primary",
        onClick: add,
        permissionCode: "B445"
      },
      {
        name: '修改支付申请',
        type: "primary",
        onClick: update,
        permissionCode: "B446"
      },{
      name: '删除',
      type: "primary",
      onClick: del,
      permissionCode: "B446"
    }
    ]
  )
}
const del = () =>{
  const record = _this.voList.getSelectedRow()
  debugger
  if (record) {
    if ((record.flowStatus === 'presubmit') && _this.$cache.getUser().id === record.createdBy) {
      _this.$Modal.confirm({
        title: '确认',
        content: '是否确认删除?',
        onOk: () => {
          _this.voList.invoke('deleteData', {...record}).then((value)=>{
            _this.$Message.success("删除成功");
            _this.voList.refresh()
          })
        },
        onCancel: () => {
        }
      })
    }else {
      _this.$Message.error('只能删除自己创建的待提交的记录');
    }
  }else {
    _this.$Message.error("请选中一条记录");
  }
}

const viewDetail = (record) => {
  // 如果是待提交状态 则可编辑 否则只读
  if ((record.flowStatus === 'presubmit') && _this.$cache.getUser().id === record.createdBy) {
    _this.$openLoading()
    _this.voList.invoke('update', {
      "feeApplyId": record.feeApplyId
    }).then((value) => {
    _this.$closeLoading()
      _this.$flexTabs.open('诉讼费用支付流程', 'After/LawSuit/FeeManage/FeeManageProcessor', {
        record: {
          taskId: value.taskId,
          procInstId: value.proc_inst_id,
          procId: value.proc_id,
          feeApplyId: value.feeApplyId,
          op: 'update'
        }, preId: props.param.__id,
      });

    }).catch(e => {
    _this.$closeLoading()

      _this.$Message.error(e.message);
    })

  } else {
    _this.$openLoading()
    _this.voList.invoke('detail', {
      "feeApplyId": record.feeApplyId
    }).then((value) => {
    _this.$closeLoading()

      _this.$flexTabs.open("诉讼费用流程", "Common/Workflow/TaskProcess/HistTaskPage", {
        record: {
          procId: value.proc_id,
          objectKey: "LawsuitFeeProcess",
          objectNo: value.taskId,
        },
        contextPath: 'After',
        preId: _this.$param().__id,
      })

    }).catch(e => {
    _this.$closeLoading()

      _this.$Message.error(e.message);
    })


  }
}

const dataReady = (voList) => {
};

const add = () => {
  _this.$openLoading()
  _this.voList.invoke('launch', {

  }).then((value) => {
    _this.$closeLoading()
    if (value.flag) {
      _this.$flexTabs.open('诉讼费用支付流程', 'After/LawSuit/FeeManage/FeeManageProcessor', {
        record: {
          taskId: value.taskId,
          procInstId: value.procInstId,
          procId: value.procId,
          feeApplyId: value.feeApplyId
        }, preId: props.param.__id,
      });
    } else {
      _this.$flexTabs.open('诉讼费用支付流程', 'After/LawSuit/FeeManage/FeeManageProcessor', {
        record: {
          taskId: value.taskId,
          procInstId: value.procInstId,
          procId: value.procId,
          feeApplyId: value.feeApplyId
        }, preId: props.param.__id,
      });
    }

  }).catch(e => {
    _this.$closeLoading()
    _this.$Message.error(e.message);
  })
}
const update = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {
    const feeApplyId = selectedRows[0].feeApplyId
    if (selectedRows[0].flowStatus === 'presubmit' && selectedRows[0].createdBy === _this.$cache.getUser().id) {
      _this.$openLoading()
      _this.voList.invoke('update', {
        feeApplyId
      }).then((value) => {
    _this.$closeLoading()
        
        _this.$flexTabs.open('诉讼费用支付流程', 'After/LawSuit/FeeManage/FeeManageProcessor', {
          record: {
            taskId: value.taskId,
            procInstId: value.procInstId,
            procId: value.procId,
            feeApplyId: value.feeApplyId,
            payId: value.payId,
            op: 'update'
          }, preId: props.param.__id,
        });

      }).catch(e => {
    _this.$closeLoading()

        _this.$Message.error(e.message);
      })
    }else{
      _this.$Message.error("仅可修改审批状态为待提交的记录");
    }
  } else {
    _this.$Message.error("请选中一条记录");
  }
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitfeemanage-list"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      // selectionType="multiple"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  )
}
</script>
