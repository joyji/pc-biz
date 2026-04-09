<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import OperateButton from './OperateButton';
import OperateRecords from './OperateRecords';
import { openCustDetailPage } from'@/hooks/useAfterApiHook';

const _this  = getCurrentInstance().proxy;
let insThis = {}
const state = reactive({
  W: 0,
});

onMounted(() => {
  state.W = insThis.establish.clientWidth * 0.1
})

const formReady = (voList) => {
  insThis.voList = voList;
  insThis.voList.addButton([
    {
      name: '分配资产运营经理',
      type: 'primary',
      permissionCode: 'B400',
      onClick: () => {
        buttonClick('分配资产运营经理', 'AllocateAssetsOperateManager', 'R0502');
      },
    },
    {
      name: '分配资产经理',
      type: 'primary',
      permissionCode: 'B401',
      onClick: () => {
        buttonClick('分配资产经理', 'AllocateAssetsManager', 'R0503');
      },
    },
    {
      name: '分配资产处置经理',
      type: 'primary',
      permissionCode: 'B402',
      onClick: () => {
        buttonClick('分配资产处置经理', 'AllocateLegalManager', 'R0504');
      },
    },
    {
      name: '维护特殊要求',
      type: 'primary',
      permissionCode: 'B403',
      onClick: () => {
        buttonClick('维护特殊要求', 'MaintainSpecialMatters');
      },
    },
    {
      name: '开启/关闭自动核销',
      type: 'primary',
      permissionCode: 'B495',
      onClick: openCloseVerification,
    },
    {
      name: '查看操作记录',
      permissionCode: 'B404',
      onClick: queryRecords,
    },
    {
      name: '导出',
      permissionCode: 'B405',
      onClick: exportExcel,
    },
  ]);
  insThis.voList.setColFixed(['contractNo','custName'], "left");
  // 特殊要求 specialRequirements
  insThis.voList.setColumnTemplate('specialRequirements', (text, record, i) => {
    return (
      <Tooltip title={text} overlayClassName={'special-msg-tooltips'}>
        <div style={{ width: state.W + 'px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {text}
        </div>
      </Tooltip>
    );
  });
}

// 查询操作记录
const queryRecords = () => {
  const param = insThis.voList.getSelectedRow();
  if (!param) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  _this.$openModal(<OperateRecords param={param} />, {
    contractId: param.contractId,
    contractStage: param.contractStage,
    contractApplyId: param.contractApplyId,
    defaultButton: false,
    title: '操作记录',
    width: '50%',
  });
}
const openCloseVerification = () => {
  const selectedRow = insThis.voList.getSelectedRow();
  const selectedRows = insThis.voList.getSelectedRows();
  if (!selectedRow) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (selectedRows.length > 1) {
    _this.$Message.warn("开启/关闭自动核销只能选择一条！");
    return;
  }

  let type = selectedRow.hasAutoVerification;
  if(!type) {
    type = 'N';
  }else {
    type = type === 'Y' ? 'N' : 'Y';
  }
  const msg = type === 'Y' ? '开启' : '关闭';
  _this.$Modal.confirm({
    title: '确认',
    content: '确认' + msg + '核销？',
    onOk: () => {
      _this.$rest.post('/contractLedger/autoVerificationFlag', {
        contractId: selectedRow.contractId,
        type,
        contractStage: selectedRow.contractStage,
      }, null, 'after') .then(res => {
        if(type ==='Y') {
          _this.$Message.info('已开启自动核销');
        } else {
          _this.$Message.info('已关闭自动核销');
        }
        tableRefresh();
      }).catch(err1 => {
        _this.$Message.error(err1.message);
      });
    },
    onCancel: () => {
    }
  })

}
const tableRefresh = () => {
  insThis.voList.refresh();
};
const buttonClick = (dialogTitle, operateType, roleId) => {
  const selectedRows = insThis.voList.getSelectedRows();
  if (!selectedRows.length) {
    _this.$Message.warn("请至少选择一条！");
    return;
  }
  if (operateType==='MaintainSpecialMatters' && selectedRows.length > 1) {
    _this.$Message.warn("维护特殊要求请只选择一条");
    return;
  }
  const contractDetailList = [];
  selectedRows.forEach(item => {
    const d = {};
    d.contractApplyId = item.contractApplyId;
    d.contractStage = item.contractStage;
    contractDetailList.push(d);
  });
  _this.$openModal(<OperateButton roleId={roleId} operateType={operateType} 
    contractDetailList={contractDetailList}
  />, {
    defaultButton: true,
    title: dialogTitle,
    width: roleId ? '66.4%' : '480px',
    onOk: (modal, component, btn) => {
      component
        .save()
        .then(() => {
          roleId && _this.$Message.success('已分配成功！');
          tableRefresh();
          modal.close();
        })
        .catch((e) => {
          btn.setLoading(false);
        });
    },
  });
};
const inProcessorFormReady = (voList) => {
  const projNameFunction = {
    code: "contractNo",
    cb: (text, record, i) => {
      return (
        <a onClick={() => goToContract(record)}>{text}</a>
      )
    }
  }
  // const clickProjNameFunction = {
  //   code: "projName",
  //   cb: (text, record, i) => {
  //     return (
  //         <a onClick={() => clickProjName(record)}>{text}</a>
  //     )
  //   }
  // }
  const clickProjNoFunction = {
    code: "projNo",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickProjName(record)}>{text}</a>
      )
    }
  }
  const clickCustNameFunction = {
    code: "custName",
    cb: (text, record, i) => {
      return (
          <a onClick={() => clickCustName(record)}>{text}</a>
      )
    }
  }
  voList.setColumnTemplate(projNameFunction.code, projNameFunction.cb);
  // voList.setColumnTemplate(clickProjNameFunction.code, clickProjNameFunction.cb);
  voList.setColumnTemplate(clickProjNoFunction.code, clickProjNoFunction.cb);
  voList.setColumnTemplate(clickCustNameFunction.code, clickCustNameFunction.cb);
}
// 跳转合同详情
const goToContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: record.contractStage,
    contractId: record.contractId,
    supplierId: record.supplierId,
    projManageId: record.pmId,
    custName: record.custName,
    projNo: record.projNo,
    contractNo: record.contractNo,
    custId: record.custId,
  });
}
// 转项目台账
// const clickProjName = (record) => {
//   _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjCreditMainPage', {
//     projManageId: record.projManageId,
//     readOnly: true
//   })
// }
const clickProjName=(record)=>{
  const workflowTask = {
    // 写死这个参数是为了在项目台账查看项目详情时能默认展示信审信息和评审记录表信息
    taskDefKey : "manageCreditFlowXXXX"
  };
  _this.$rest.get(`/credit/getProcId/${record.projNo}`, {},undefined,'pre').then(res =>{
    _this.$flexTabs.open('项目详情', 'Pre/Credit/ManageCredit/ProjAudit/ProjFlowDetail/ProjectDetail', {
      projManageId: record.projManageId,
      projNo:record.projNo,
      procId: res,
      workflowTask,
      readOnly: true
    })
  });
}
const clickCustName = (record) => {
  openCustDetailPage(_this, record.custId);
}
// 导出
const exportExcel = () => {
  const allSelctedRows = insThis.voList.getAllSelectedRows();
  if (allSelctedRows.length) {
    insThis.voList.exportExcel(true, '合同台账.xlsx', allSelctedRows);
  } else {
    insThis.voList.exportExcel(true, '合同台账.xlsx');
  }
}

const _render = () => {
  return (
    <div ref={instance => insThis.establish = instance}>
      <DataTable
        dataFormId="contractledger-ContractList"
        formReady={formReady}
        contextPath="after"
        dataReady={inProcessorFormReady}
        pageSize={20} 
        autoScroll={true}
        selectionType='multiple'
        hiddenTooltipColumns={['specialRequirements']}
        distinctAutoSearch={true}
        enableTotal
      />
    </div>
  )
}
</script>

<style lang="less">
.special-msg-tooltips {
  .ant-tooltip-inner {
    max-height: 200px;
    overflow-y: auto;
  }
}
</style>
