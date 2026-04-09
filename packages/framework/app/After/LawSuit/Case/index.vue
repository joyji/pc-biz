<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import SelectApply from "./SelectApply.vue";
import { Tooltip } from 'ant-design-vue';

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('no', (text, record, i) => {
    return <a onClick={() => viewNoDetail(record)}>{record.no}</a>;
  });
  _this.voList.setColumnTemplate('caseNo', (text, record, i) => {
    return <a onClick={() => viewDetail(record)}>{record.caseNo}</a>;
  });
  _this.voList.addButton(
    [
      {
        name: "新增",
        type: "primary",
        onClick: add,
        permissionCode: "B438"
      },
      {
        name: "修改",
        type: "primary",
        onClick: update,
        permissionCode: "B439"
      },
      {
        name: "删除",
        type: "primary",
        onClick: del,
        permissionCode: "B440"
      },
      {
        name: "导出",
        type: "primary",
        onClick: exportData,
        permissionCode: "B441"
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

const viewNoDetail = (record) => {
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

const viewDetail = (record) => {
  _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
    preId: props.param.__id,
    caseId: record.caseId,
    caseNo: record.caseNo,
    customerName: record.customerName,
    readOnly:true
  });
}

const dataReady = (voList) => {
};

const add = () => {
  _this.modal = _this.$openModal(<SelectApply close={() => _this.modal.close()} />, {
    defaultButton: true,
    title: '新增诉讼案件',
    width: '50%',
    onOk: (modal, component, btn) => {
      const selected = component.getSelectData();
      if (selected.length === 1) {
        const lawsuitApplyId = selected[0].lawsuitApplyId
        _this.voList.invoke('launch', {
          lawsuitApplyId
        }).then((value) => {
          _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
            preId: props.param.__id,
            caseId: value.caseId,
            caseNo: value.caseNo,
            customerName: value.customerName
          });
          modal.close()

        }).catch(e => {
          _this.$Message.error(e.message);
        })
      } else {
        _this.$Message.warn("请选择一条数据");
      }
    },
    onCancel: (a, b) => {
    }
  });
}

const update = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {
    const stageName = selectedRows[0].stageName;
    if (_this.$cache.getUser().id !== selectedRows[0].createdBy || stageName === 'End' || stageName === 'Withdraw') {
      _this.$Message.error('只能修改自己创建的非结案或撤诉记录');
      return;
    }

    const caseId = selectedRows[0].caseId
    const caseNo = selectedRows[0].caseNo
    _this.voList.invoke('update', {
      caseId
    }).then((value) => {
      _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
        preId: props.param.__id,
        caseId: value.caseId,
        caseNo: value.caseNo,
        customerName: value.customerName
      });

    }).catch(e => {
      _this.$Message.error(e.message);
    })
  } else {
    _this.$Message.warn("请选择一行数据进行操作");
  }
}
const del = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0) {
    if (selectedRows.length > 1) {
      _this.$Message.warn('请选中一条记录');
      return;
    }
    _this.$rest.post('/lawsuitcase/delCheck', {
      "caseId": selectedRows[0].caseId
    }, null, 'after').then((res) => {
      console.log(res)
      if (res.code === '500') {
        _this.$Message.error(res.msg);
        return;
      }
      _this.$Modal.confirm({
        title: '删除提示',
        content: '是否确认删除',
        onOk: () => {
          _this.voList.deleteRows(selectedRows);
        },
        onCancel() {
        }
      })

    }).catch(e => {
      _this.$Notify.error(e.message);
    });


  } else {
    _this.$Message.warn('请选中一条记录');
  }

}
const exportData = () => {
  const date = new Date();
  const year = date.getFullYear()
  let month = String(date.getMonth() + 1).padStart(2,'0')
  let day = String(date.getDate()).padStart(2,'0')
  _this.voList.exportExcel(true, '诉讼案件' + year + month + day + '.xlsx');
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitcase-list"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      params={{}}
      pageSize={20}
      autoScroll={true}
      hiddenTooltipColumns={['contractNo']}
    />
  )
}
</script>
