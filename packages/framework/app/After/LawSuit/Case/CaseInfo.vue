<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import { DatePicker, DetailInfo } from '@amix/components';

import dayjs from 'dayjs';
import ProgressAdd from './Add/ProgressAdd.vue';
import AddStageLaw from './AddStageLaw.vue';
import { reactive } from 'vue';
const props = defineProps(['param']);
const _this  = getCurrentInstance().proxy;
let btnDisable = true
const currentCaseStage = props.param.currentCaseStage;
  if(props.param.readOnly){
    btnDisable = false
  }else{
    if (currentCaseStage === 'Withdraw' || currentCaseStage === 'End' || currentCaseStage === 'Fulfit') {
    btnDisable = false;
  }
  }

const state = reactive({
  btnDisable: btnDisable,
  bookDate:null,
  lawsuitTime:null,
  voContractBookDate:null,
  defaultSelectedRows: []
});

const formReady = (voInfo) => {
  _this.voInfo = voInfo;
}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo;
  // 立案日期  bookDate
  _this.voInfo.setItemOnChange('bookDate', (v) => {
    state.bookDate = v;
    // 诉讼时效是否大于立案日期
    if (state.lawsuitTime && state.lawsuitTime < v) {
      _this.voInfo.setValue('lawsuitTime', null)
    }
  });

  _this.voInfo.setItemOnChange('lawsuitTime', (v) => {
    state.lawsuitTime = v;
    // 诉讼时效是否大于立案日期
  });
  _this.voInfo.setItemTemplate('lawsuitTime', (text, record, i) => {
    return (
      <DatePicker
        disabledDate={disabledDate}
        value={text}
      />
    )
  });
}

// 设置不可选的日期
const disabledDate = (current) => {
  const datastamp = current.toDate(); // 当前日期 
  const bookDate = _this.voInfo.getValue('bookDate')
  const start = dayjs(bookDate).valueOf();
  if (datastamp >= start ) return false // 可选
  return true // 不可选
}

const save = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values);
  })
}



onMounted(() => {

});

// 案件推进情况
const progressFormReady = (voList) => {
  _this.voProgressList = voList;
  if (state.btnDisable){
    _this.voProgressList.addButton(
        [
          {
            name: '新增',
            type: 'primary',
            onClick: add,
          },
          {
            name: '修改',
            type: 'primary',
            onClick: update
          },
          {
            name: '删除',
            type: 'primary',
            onClick: del
          },
          {
            name: '导出',
            type: 'secondary',
            onClick: exportData
          }
        ]
    )
  }
}
const exportData = () => {
  const rows = _this.voProgressList.getSelectedRows();
  let caseNo = _this.voInfo.getValue('caseNo');
  const date = new Date();
  const year = date.getFullYear()
  let month = String(date.getMonth() + 1).padStart(2,'0')
  let day = String(date.getDate()).padStart(2,'0')
  if (rows.size() ===0){
    _this.voProgressList.exportExcel(true, caseNo + '案件推进情况' + year + month + day + '.xlsx');
  }else {
    _this.voProgressList.exportExcel(true, caseNo + '案件推进情况' + year + month + day + '.xlsx',rows);

  }
}
const add = () => {

  _this.$openModal(<ProgressAdd param={
    {
      ...props.param, progressId: 'x',
      selectedRows: []
    }} />, {
    defaultButton: true,
    title: '案件推进情况维护',
    width: '600px',
    onOk: (modal, component, btn) => {
      // const data=component.getData();
      component.save((err, values) => {
        _this.voProgressList.refresh();
        modal.close();
        if (err) {
          _this.$Message.error(err.message);
        }
      })
    },
    onCancel: (a, b) => {
    }
  });
}

const update = () => {
  const selectedRows = _this.voProgressList.getSelectedRows();
  if (selectedRows.length === 1) {
    const object1 = { contractNo: selectedRows[0].contractNos, contractId: selectedRows[0].contractId };
    _this.$openModal(<ProgressAdd param={
      {
        ...props.param,
        progressId: selectedRows[0].progressId,
        selectedRows: [object1]
      }} />, {
      defaultButton: true,
      title: '案件推进情况维护',
      width: '600px',
      onOk: (modal, component, btn) => {
        // const data=component.getData();
        component.save(() => {
          _this.voProgressList.refresh();
          modal.close()  // 请求成功处理'
        })
        // _this.voProgressList.addRow(data)
        // _this.voProgressList.saveData()
      },
      onCancel: (a, b) => {
      }
    });
  } else {
    _this.$Message.warn('请选中一条记录');
  }
}

const del = () => {
  const selectedRows = _this.voProgressList.getSelectedRows();
  if (selectedRows.length > 0) {
    _this.$Modal.confirm({
      title: '删除提示',
      content: '是否确认删除',
      onOk: () => {
        _this.voProgressList.deleteRows(selectedRows)
      },
      onCancel() {

      }
    })
  } else {
    _this.$Message.warn('请选中一条记录');
  }
}

const progressDataReady = (voList) => {
  _this.voProgressList = voList;
  _this.voProgressList.setColumnTemplate('contractNos',(text)=>{
    if(!text){
      return '--'
    }
    if(text.split(',').length>1){
      return <Tooltip title={text}>{text.split(',').splice(0,1).join(',')+'...'}</Tooltip>
    }
    return text
  })
}
const bookDateDisabledDate= (current,record) =>{
if(record.lawsuitTime){
  return current && current >  dayjs(record.lawsuitTime).endOf('day').subtract(1,'day')
}else{
  return null
}
}
const lawsuitTimeDisabledDate = (current,record) =>{
  if(record.bookDate){
  return current && current < dayjs(record.bookDate).endOf('day')
}else{
  return null
}
}

// 诉讼合同
const contractFormReady = (voList) => {
  _this.voContractList = voList;
  _this.voContractList.setColumnTemplate('contractNo', (text, record, i) => {
    return <a onClick={() => viewContract(record)}>{record.contractNo}</a>;
  });
  _this.voContractList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => viewCust(record)}>{record.custName}</a>;
  });
  // _this.voContractList.setColumnsEditMode(['lawsuitTime'])
  // _this.voContractList.setColumnsEditMode(['bookDate'])

  _this.voContractList.setColumnTemplate("objName", (text, record, i) => {
    if(record.objName != null && typeof record.objName==="string"){
      const temp=record.objName.replaceAll("\\", "")
      record.objName=temp
      record.objName=JSON.parse(record.objName)
    }
    return (
        <div>
          {
            record.objName.map((item,index)=>{
              return <div>
                <a onClick={() => viewContractCust(record,index)} style={{ color: '#0f56D5' }}>{item.custName}</a>
              </div>
            })
          }
        </div>
    )
  })
  if(state.btnDisable){
    _this.voContractList.setColumnTemplate('bookDate',(value,record)=>{
    return <DatePicker onChange={value=>record.bookDate = value}  style={{width:'150px'}} value = {value} disabledDate={(current)=>bookDateDisabledDate(current,record)}/>
  })
  _this.voContractList.setColumnTemplate('lawsuitTime',(value,record)=>{
    return <DatePicker onChange={value=>record.lawsuitTime = value} style={{width:'150px'}} value = {value} disabledDate={(current)=>lawsuitTimeDisabledDate(current,record)}/>
  })
  }
  _this.voContractList.setColFixed(['contractNo','lessorName','bookDate','lawsuitTime','custName'],'left')
 

}

const viewContractCust = (record, index) => {
  let custId = record.objName[index].custId;
  _this.$rest.post('/lawsuitcase/getCustInfo', {
    "custId": custId
  }, null, 'after').then((res) => {
    if (res.data && res.data === 'CUST_INFO_COMPANY') {
      _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
        id: custId,
        readOnly: true,
        authCheck: true
      });
    } else if (res.data && res.data === 'CUST_INFO_PERSON') {
      _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/Individual/IndividualInfo', {
        id: custId,
        readOnly: true
      })
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}


const viewContract = (record) => {
  _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
    contractApplyId: record.contractApplyId,
    contractStage: 1,
    contractId: record.contractId,
    supplierId: record.supplierId,
    projNo: record.projNo,
    projManageId: record.pmId,
    custName: record.custName,
    contractNo: record.contractNo,
    custId: record.custId
  });
}

const viewCust = (record) => {
  _this.$flexTabs.open('客户详情', 'Cust/CustomerMana/EnterpriseList/EnterpriseInfo', {
    id: record.custId,
    readOnly: true,
    authCheck: true
  });
}

const contractDataReady = (voList) => {
  _this.voContractList = voList;
  
}

// 代理律师
const lawyerFormReady = (voList) => {
  _this.voLawyerList = voList;
}

const lawyerDataReady = (voList) => {
}

// 受理机关信息
const govFormReady = (voList) => {
  _this.voGovList = voList;
  _this.voGovList.setColumnTemplate('address', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
        </AutoTooltip>
    );
  });
}

const govDataReady = (voList) => {
}
// 费用信息
const feeFormReady = (voList) => {
  _this.voFeeList = voList;
  _this.voFeeList.setColumnTemplate('feeDesc', (text, record, i) => {
    return (
        <AutoTooltip title={text}>
          <div style={{ width: '400px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{text}</div>
        </AutoTooltip>
    );
  });
  _this.voFeeList.setColFixed(['stageCode','feeNo','feeType'],'left')

}

const feeDataReady = (voList) => {
}

// 交易明细
const tradeFormReady = (voList) => {
  _this.voTradeList = voList;
  _this.voTradeList.setColFixed(['redRushFlag','caseNo','feeNo','feeType'],'left')

}

const tradeDataReady = (voList) => {
}


const addStage = () => {
  _this.$rest.post('/lawsuitcase/checkCaseStageSubmit', {
    "caseId": props.param.caseId
  }, null, 'after').then((res) => {
    if (res.data != null && res.data !== undefined) {
      if (!res.data.caseVerfied) {
        _this.$Message.warn("请先暂存或保存必填字段内容")
      } else {
        if (!res.data.stageVerfied) {
          _this.$Message.warn("当前案件" + res.data.stageName + "信息录入不完整或录入有误，请检查。")
        }else {
          addStageLawParam();
        }
      }
    }
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}
const addStageLawParam = () => {
  caseBaseInfoValidate((error) => {
    if (!error) {
      const addStageLawParam = { "caseId": props.param.caseId }
      _this.$openModal(<AddStageLaw param={addStageLawParam} />, {
        defaultButton: true,
        title: '新增诉讼阶段',
        width: '480px',
        addStageLawParam,
        onOk: (modal, component, btn) => {
          component.save().then(data => {
            modal.close();
            _this.$emit('addLaw', data)
          }).catch(e => {
          });
        },
        onCancel: (a, b) => {
        }
      });
    } else {
      _this.$Message.warn("信息录入不完整或录入有误，请检查。")
    }
  });
}

const getBaseInfo = () => {
  return _this.voInfo.getData()
}

const getVoContractList = ()=>{
  return _this.voContractList.getData();
}
const getCaseId = () => {
  return props.param.caseId;
}

const caseBaseInfoValidate = (cb) => {
  _this.voInfo.validate(cb, _this.voInfo.getData(), true)

}

const cancel = () => {
  _this.$flexTabs.close(props.param.__id)
}

const quickSave = () => {
  const data = getBaseInfo();
  const ContractList = getVoContractList();

  _this.$rest.post('/lawsuitcase/save', {
    ...data,
    'ContractList':ContractList
  }, null, 'after').then(() => {
    _this.$Message.success("操作成功");
  }).catch(e => {
    _this.$Notify.error(e.message);
  });
}


const saveUserInfo = () => {
  const data = getBaseInfo();
  const ContractList = getVoContractList();

  caseBaseInfoValidate((error) => {
    if (!error) {
      _this.$rest.post('/lawsuitcase/save', {
        ...data,
        'ContractList':ContractList
      }, null, 'after').then(() => {
        _this.$Message.success("操作成功");
      }).catch(e => {
        _this.$Notify.error(e.message);
      });
    } else {
      _this.$Message.warn("信息录入不完整或录入有误，请检查。")
    }
  })
}

const tmpSaveUserInfo = () => {
  const data = getBaseInfo();
  const ContractList = getVoContractList();
  _this.$rest.post('/lawsuitcase/save', {
    ...data,
    'ContractList': ContractList
  }, null, 'after').then(() => {
    _this.$Message.success("操作成功");
    _this.voInfo.refresh();
  }).catch(e => {
    _this.$Notify.error(e.message);
  });

}

const contractChange = (record,code)=>{
  if(code==='bookDate'){
    _this.voContractList.setDataRow({
      lawsuitTime:''
    },record.contractApplyId)
  }
}

const submitUserInfo = () => {
  _this.$Modal.confirm({
    title: '请确认',
    content: '请确认是否继续提交？',
    onOk: () => {
      const data = getBaseInfo();
      const ContractList = getVoContractList();

      caseBaseInfoValidate((error) => {
        if (!error) {
          _this.$rest.post('/lawsuitcase/save', {
            ...data,
            'ContractList':ContractList
          }, null, 'after').then(() => {
            _this.$Message.success("操作成功");
            _this.$flexTabs.close(props?.param?.__id);
            props?.param?.preId && _this.$flexTabs.refresh(props?.param?.preId);

          }).catch(e => {
            _this.$Notify.error(e.message);
          });
        } else {
          _this.$Message.warn("信息录入不完整或录入有误，请检查。")
        }
      })
    }
  });
}

const _render = () => {
  return <div>
    {state.btnDisable && <div class="case-toFixed">
      <Button onClick={addStage} type="primary" class="addStage">
        新增阶段
      </Button>
      <Button onClick={tmpSaveUserInfo} type="primary" class="dlbtn">
        暂存
      </Button>
      <Button onClick={saveUserInfo} type="primary" class="dlbtn">
        保存
      </Button>
      <Button onClick={submitUserInfo} type="primary" class="dlbtn">
        提交
      </Button>
    </div>}
    <div class={'ro-tabs-content'} style={{marginTop:!state.btnDisable?'0px':'60px',height:!state.btnDisable?'calc(100vh - 150px)':'calc(100vh - 210px)'}}>
    <Fieldset legend="基本信息">
      <DetailInfo
        dataFormId="lawsuitcase-caseBaseInfo"
        formReady={formReady}
        dataReady={dataReady}
        reading={!state.btnDisable}
        contextPath="after"
        params={{ caseId: props.param.caseId }}
      />
    </Fieldset>
    <Fieldset legend="案件推进情况">
      <DataTable
        dataFormId="lawsuitcase-progress"
        formReady={progressFormReady}
        dataReady={progressDataReady}
        contextPath="after"
        selectionType="multiple"
        params={{ caseId: props.param.caseId }}
      />
    </Fieldset>
    <Fieldset legend="诉讼合同信息">
      <DataTable
        dataFormId="lawsuitcase-contract"
        formReady={contractFormReady}
        dataReady={contractDataReady}
        contextPath="after"
        majorKey={'contractApplyId'}
        onChange={contractChange}
        params={{ caseId: props.param.caseId }}
      />
    </Fieldset>
    <Fieldset legend="代理律师信息">
      <DataTable
        dataFormId="lawsuitcase-lawyer_index"
        formReady={lawyerFormReady}
        dataReady={lawyerDataReady}
        contextPath="after"
        params={{ caseId: props.param.caseId }}
      />
    </Fieldset>
    <Fieldset legend="受理机关信息">
      <DataTable
        dataFormId="lawsuitcase-gov_index"
        formReady={govFormReady}
        dataReady={govDataReady}
        hiddenTooltipColumns={['address']}
        contextPath="after"
        params={{ caseId: props.param.caseId }}
      />
    </Fieldset>
    <Fieldset legend="费用信息">
      <DataTable
        dataFormId="lawsuitcase-fee_index"
        formReady={feeFormReady}
        dataReady={feeDataReady}
        hiddenTooltipColumns={['feeDesc']}
        contextPath="after"
        params={{ caseId: props.param.caseId }}
      />
    </Fieldset>
    <Fieldset legend="交易明细">
      <DataTable
          dataFormId="lawsuitcase-tradeDetails"
          formReady={tradeFormReady}
          dataReady={tradeDataReady}
          contextPath="after"
          params={{caseId: props.param.caseId}}
      />
    </Fieldset>
  </div>
  </div>
}
defineExpose({
  // 暴露方法供父组件调用
  save,
  getBaseInfo
})
</script>
<style lang='less'>
.addStage {
  margin-left: 20px;
}
.case-toFixed{
  height: 40px;
  position: fixed;
  width: 100%;
  z-index: 10;
  top: 143px;
  background:white !important;
  border-bottom: 1px solid rgba(5, 5, 5, 0.06);
  text-align: right;
  padding-right: 20px;
}
.ro-tabs-content{
  height: calc(100vh - 210px);
  overflow: auto;
}
</style>
