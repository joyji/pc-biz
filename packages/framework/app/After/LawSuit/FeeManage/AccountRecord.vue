<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

const _this  = getCurrentInstance().proxy;

const props = defineProps({})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
    [
      {
        name: '推送财务确认',
        onClick: push,
        permissionCode: "B447",
        type: 'primary'
      },
      {
        name: '确认',
        onClick: conf,
        type: 'primary',
        permissionCode: "B448"
      },
      {
        name: '退回',
        onClick: back,
        type: 'primary',
        permissionCode: "B449"
      },
      {
        name: '导出',
        type: 'primary',
        onClick: () => exportFeeAccountData(),
        permissionCode: "B450"
      }
    ]
  )

  const exportFeeAccountData =() =>{
    const selectedRows = _this.voList.getSelectedRows()
    const feeIds = []

    if (selectedRows !== null || selectedRows !== undefined){
      selectedRows.forEach(element => {
        const item = {"feeId":element.feeId}
        feeIds.push(item)
      })
    }

    _this.$rest.download('/lawsuitfeemanage/exportFeeAccountData', 'post', {
      "feeIds":JSON.stringify(feeIds)
    }, undefined, 'default', 'after');
  }
  _this.voList.setColFixed(['feeNo','customerName'],'left')

  _this.voList.setColumnTemplate('caseNo', (text, record, i) => {
    return <a onClick={() => viewCaseDetail(record)}>{record.caseNo}</a>;
  });

}

const viewCaseDetail = (record) => {
  _this.$flexTabs.open('诉讼案件详情', 'After/LawSuit/Case/DetailIndex', {
    // preId: props.param.__id,
    caseId: record.caseId,
    readOnly:true
  });
}


const dataReady = (voList) => {
   _this.voList = voList
  _this.voList.setColumnTemplate('contractNo', (text, record, i) => {
    if(!text){
      return '--'
    }
    const contractNo = record.contractNo ? record.contractNo.split(',').splice(0,1) : [];
    return (
        <div>
          <Tooltip title={text}>
          <>{contractNo.map((contractNo, index) => {
            const trimmedContractNo = contractNo.trim();
            return (
                  <a
                      key={index}
                      style={{ marginRight: '5px' }}
                      onClick={() => goToContract(trimmedContractNo)}
                  >
                    {trimmedContractNo}
                  </a>
            );
          })}{text.split(',').length>1&&'...'}</>
          </Tooltip>
        </div>
    );
  });

};

const push = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if(selectedRows.length >0) {
    _this.voList.invoke('validatePush',{data:selectedRows}).then(response => {
      _this.$Modal.confirm({
        title: '推送财务确认',
        content: '请确认是否将选中记录推送给财务对账？',
        onOk: () => {
          _this.voList.invoke('push', {
            "selectedRows": selectedRows,
            "type": "Pushed"
          }).then((value) => {

            _this.$Message.success('推送成功');
            _this.voList.refresh();

          }).catch(e => {
            _this.$Message.error(e.message);
          })
        },
        onCancel() {
        }
      })
    }).catch(e => {
      _this.$Message.error(e.message)
    })
  }
  else{
    _this.$Message.warn("请选中一条记录");
  }

}
const conf = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if(selectedRows.length >0){
    _this.voList.invoke('validateData',{data:selectedRows}).then((res) => {
      _this.$Modal.confirm({
        title: '确认操作',
        content: '请确认是否已完成选中交易明细的核对？',
        onOk: () => {
          _this.voList.invoke('push', {
            "selectedRows": selectedRows,
            "type": "Confirm"
          }).then((value) => {
            _this.$Message.info('确认成功');
            _this.voList.refresh();
          }).catch(e => {
            _this.$Message.error(e.message);
          })
        }
      })
    }).catch(e => {
      _this.$Message.error(e.message)
    })
  }else{
    _this.$Message.warn("请选中一条记录");
  }
}

const back = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if(selectedRows.length >0){
    _this.voList.invoke('validate',{data:selectedRows}).then((value) => {
      _this.$Modal.confirm({
        title: '退回操作',
        content: ' 请确认是否将选中的交易明细进行退回处理？',
        onOk: () => {
          _this.voList.invoke('push', {
            "selectedRows":selectedRows,
            "type":"Back"
          }).then((value)=>{

            _this.$Message.info('退回成功');
            _this.voList.refresh();

          }).catch(e => {
            _this.$Message.error(e.message);
          })
        },
        onCancel() {
        }
      })
    }).catch(e => {
      _this.$Message.error(e.message)
    })
  } else {
    _this.$Message.warn("请选中一条记录");
  }
}
const exportData = () => {
  _this.voList.exportExcel(true, '诉讼费用对账.xlsx');
}

const tableRefresh = () => {
  _this.voList.refresh()
}


// 跳转合同详情
const goToContract = (contractNo) => {
  _this.voList.invoke('queryContractData', {'contractNo':contractNo}).then((value) => {
    _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
      contractApplyId: value.contractApplyId,
      contractStage: value.contractStage,
      contractId: value.contractId,
      supplierId: value.supplierId,
      projManageId: value.pmId,
      custName: value.custName,
      projNo: value.projNo,
      contractNo: value.contractNo,
      custId: value.custId,
    });
  }).catch(e => {
    console.log('查询合同跳转参数失败', e);
    _this.$Message.error(e.message);
  });
  
}

const _render = () => {
  return (
    <DataTable
      dataFormId="lawsuitfeemanage-accountRecord"
      formReady={formReady}
      dataReady={dataReady}
      contextPath="after"
      selectionType="multiple"
      params={{}}
      pageSize={20}
      autoScroll={true}
    />
  )
}
</script>
<style lang='less'>
</style>

