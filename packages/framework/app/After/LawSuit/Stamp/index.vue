<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import { openCustDetailPage } from '@/hooks/useAfterApiHook'

const _this  = getCurrentInstance().proxy;

const props = defineProps(['param']);

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.setColumnTemplate('no', (text, record, i) => {
    return <a onClick={() => viewStampDetail(record)}>{record.no}</a>;
  });
  _this.voList.setColumnTemplate('caseNo', (text, record, i) => {
    if(!text){
          return '--'
        }
    const caseNos = record.caseNo ? record.caseNo.split(',') : [];
    return (
      <div>
        {caseNos.map((caseNo, index) => {
          const trimmedCaseNo = caseNo.trim();
          return (
            <div key={index}>
              <a
                key={index}
                style={{ marginRight: '5px' }}
                onClick={() => viewCaseDetail(record,trimmedCaseNo)}
              >
                {trimmedCaseNo}
              </a>
            </div>
          );
        })}
      </div>
    );
  });
  _this.voList.setColumnTemplate('customerName', (text, record, i) => {
    if(!text){
      return '--'
    }
  const names = record.customerName ? record.customerName.split(',').splice(0,1) : [];
  return (
      <div>
        <Tooltip title={text}>
      <>{names.map((name, index) => {
        const trimmedName = name.trim();
        const custId = findCustId(trimmedName,record)
        return (
          <span key = {index}>
              <a
                key={index}
                style={{ marginRight: '5px' }}
                onClick={() => viewCustDetail(custId)}
              >
                {trimmedName}
              </a>
              {index < names.length - 1 && ','}
          </span>
        );
      })}{text.split(',').length>1&&'...'}</>
        </Tooltip>
      </div>
  );
})
  _this.voList.addButton(
    [
      {
        name: "新增",
        type: "primary",
        onClick: add,
        permissionCode: "B442"
      },
      {
        name: "修改",
        type: "primary",
        onClick: update,
        permissionCode: "B443"
      },
      {
        name: "删除",
        type: "primary",
        onClick: del,
        permissionCode: "B444"
      }
    ]
  )
}

const findCustId = (custName,record) => {
  const custMap = record.custMap;
  const find = custMap.find(item =>item.custName ===custName);
  return find ? find.custId:null;
}

const viewStampDetail = (record) => {
  _this.voList.invoke('detail', {
    "stampId": record.stampId
  }).then((value) => {
    _this.$flexTabs.open("诉讼材料用印流程", "Common/Workflow/TaskProcess/HistTaskPage", {
      record: {
        procId: value.proc_id,
        objectKey: "LawsuitStampProcess",
        objectNo: value.taskId,
      },
      contextPath: 'After',
      preId: _this.$param().__id,
    })

  }).catch(e => {
    _this.$Message.error(e.message);
  })
}

const viewCaseDetail = (record,caseNo) => {
  _this.$rest.get(`/lawsuitstamp/getCaseId/${caseNo}`, {},undefined,'after').then(res => {
    if (res) {
      _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
        preId: props.param.__id,
        caseId: res,
        readOnly:true
      });
      // getLessorInfoById(res);
    }
  }).catch(error => {
    _this.$Message.error(error.message)
  })
  
}

const viewCustDetail = (custId) => {
  openCustDetailPage(_this, custId);
}

const dataReady = (voList) => {
};

const add = () => {
  _this.$openLoading()
  _this.voList.invoke('launch', {
  }).then((value) => {
    _this.$closeLoading()
    _this.$flexTabs.open('诉讼材料用印流程', 'After/LawSuit/Stamp/StampProcessor', {
      record: {
        taskId: value.taskId,
        taskDefKey: value.taskDefKey,
        taskName: value.taskName,
        procInstId: value.procInstId,
        procId: value.procId,
        stampId: value.stampId
      }, preId: props.param.__id,
    });
  }).catch(e => {
    _this.$Message.error(e.message);
  })
}



const update = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {

    if (selectedRows[0].flowStatus !== 'presubmit') {
      _this.$Message.error("只能修改审批状态为待提交的记录");
      return;
    }
    const stampId = selectedRows[0].stampId
  _this.$openLoading()

    _this.voList.invoke('update', {
      stampId
    }).then((value) => {
    _this.$closeLoading()

      _this.$flexTabs.open('诉讼材料用印流程', 'After/LawSuit/Stamp/StampProcessor', {
        record: {
          taskId: value.taskId,
          taskDefKey: value.taskDefKey,
          taskName: value.taskName,
          procInstId: value.proc_inst_id,
          procId: value.proc_id,
          stampId: value.stampId,
          op: 'update'
        }, preId: props.param.__id,
      });

    }).catch(e => {
      _this.$Message.error(e.message);
    })
  } else {
    _this.$Message.error("请选中一条记录");
  }
}

const del = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length > 0 && selectedRows.length === 1) {
    const lawsuitApplyId = selectedRows[0].lawsuitApplyId;
    const createdBy = selectedRows[0].createdBy;
    if (selectedRows[0].flowStatus !== 'presubmit') {
      _this.$Message.error("只能删除审批状态为待提交的记录");
      return;
    }
    if(createdBy !== _this.$cache.getUser().id){
      _this.$Message.error("只能删除自己创建的数据");
      return;
    }
  }
  if (selectedRows.length === 1) {
    _this.$Modal.confirm({
      title: '删除提示',
      content: '是否确认删除',
      onOk: () => {
        _this.voList.invoke('deleteLawsuitStamp', {
          "stampId": selectedRows[0].stampId
        }).then((value) => {
          _this.$Message.success("删除成功");
          tableRefresh();
        }).catch(e => {
          _this.$Message.error(e.message);
        })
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
      dataFormId="lawsuitstamp-list"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      autoScroll={true}
      pageSize={20}
      params={{}}
    />
  )
}
</script>