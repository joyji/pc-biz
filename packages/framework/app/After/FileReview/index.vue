<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import { Modal, openModal } from '@amix/components/src/index';
import { openCustDetailPage } from '@/hooks/useAfterApiHook'
import FileReviewContractList from './FileReviewContractList.vue'

let _this  = getCurrentInstance().proxy;
const props = defineProps({ param: Object });
const state = reactive({
});
console.log(props);

const handlerAdd = () => {
  let row = null;
  const modal = _this.$openModal(<FileReviewContractList />, {
    defaultButton: true,
    title: '选择合同',
    onOk: (modal, compnent, btn) => {
      row = compnent.getData();
      modal.close();
      // 发起：租后文件审核流程
      _this.$openLoading('',2000)
      _this.voList.invoke("startFileReviewProgress", {
        ...row
      }).then((res) => {
        _this.$closeLoading()
        if (res.code === '00000000') {
          _this.$flexTabs.open("租后文件审核流程", "After/FileReview/Detail/Processor/FileReviewApproveFlowProcessor", {
            record: { ...res.data },
            preId: props.param.__id
          });
          _this.voList.refresh();
        } else {
          _this.$Message.error('发起流程失败！')
        }
      }).catch(e=>{
        _this.$closeLoading()

      });
    },
    onCancel: () => { }
  })

}

const handlerDelete = () => {
  const row = _this.voList.getSelectedRow();
  const approveStatus = row.approvalStatus;
  const createBy = row.createdBy;
  if (approveStatus !== 'presubmit') {
    _this.$Message.error('只能删除自己创建的待提交的记录！');
    return;
  }
  if (createBy !== _this.$cache.getUser().id) {
    _this.$Message.error('只能删除自己创建的待提交的记录！');
    return
  }
  Modal.confirm({
    title: '提示',
    content: '确定删除吗?',
    onOk: () => {
      _this.voList.deleteRow(row);
    },
    onCancel: () => {
    }
  });
}

const handlerEdit = () => {
  const row = _this.voList.getSelectedRow();
  if (row.approvalStatus !== 'presubmit') {
    _this.$Message.error('只能修改审批状态为待提交的记录');
    return;
  }
  goToProcessPage(row);
}
const goToProcessPage = (record) => {
  getTaskId(record, () => {
    let url = ''
    if (record.approvalStatus !== 'presubmit' || record.createdBy !== _this.$cache.getUser().id) {
      url = 'Common/Workflow/TaskProcess/HistTaskPage'
    } else {
      url = 'After/FileReview/Detail/Processor/FileReviewApproveFlowProcessor'
    }
    _this.$flexTabs.open("租后文件审核审批流程", url, { record, indexRefresh: _this.voList.refresh, preId: props.param.__id })

  })

}

const formReady = (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '新增',
    permissionCode: 'B451',
    onClick: handlerAdd
  }, {
    name: '修改',
    selectBind: true,
    permissionCode: 'B452',
    onClick: handlerEdit
  }, {
    name: '删除',
    selectBind: true,
    permissionCode: 'B453',
    onClick: handlerDelete
  }
  ]);

  _this.voList.setColumnTemplate("requestCode", (text, record, i) => {
    if (record === null || record === undefined) return;
    // 申请编号
    return <a onClick={() => goToProcessPage(record)} >{text} </a>
  });

  _this.voList.setColumnTemplate("contractNo", (text, record, i) => {
    // 业务合同编号
    return (
      <a
        onClick={() =>
          _this.$Message.info('TODO 待对接！')
        }
      >
        {text}
      </a>
    );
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
  _this.voList.setColFixed(['requestCode','contractNo','custName'],'left')

};


const openEnterpriceReceiverModal = (record) => {
  openCustDetailPage(_this, record.custId);
}
const dataReady = (voList) => {
  const projNameFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
        <a onClick={() => goToContract(record)}>{text}</a>
      )
    }
  }
  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
};

// 跳转合同详情
const goToContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: 1,
    contractId: record.contractNo,
    supplierId: '',
  });
}

const getTaskId = (record, callback) => {
  _this.voList.invoke('getTaskId', { ...record }).then((res) => {
    if (res) {
      record.taskId = res;
      callback && callback(record);
    }
  })
}

const render = () => {
  return (
    <DataTable
      dataFormId="filereview-FileReviewList"
      formReady={formReady}
      dataReady={dataReady}
      contextPath={'after'}
      autoScroll={true}
      pageSize={20} 
    />
  )
}
</script>
