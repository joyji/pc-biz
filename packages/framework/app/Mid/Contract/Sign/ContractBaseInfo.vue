<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,DataTablePicker, Button,} from '@amix/components';

const props = defineProps({
  contractApplyId: String,
  contractId: String,
  taskDefKey: String,
  readOnly: Boolean
})
const state = reactive({
  valueTips:{'hasInitialRegister':''}
})
const _this = getCurrentInstance().proxy;
let insThis = {}
onUnmounted(()=>{

})

insThis.contractNoFunction = {
  code: "contractNo",
  cb: (text, record, i) => {
    return (
        <a onClick={() => clickContractNo(record)}>{text}</a>
    )
  }
}

const formReady = (voinfo) => {
  insThis.voinfo = voinfo
  insThis.voinfo.setItemTemplate(insThis.contractNoFunction.code, insThis.contractNoFunction.cb);
}

const dataReady = (voinfo) => {
  insThis.voinfo = voinfo
  // 是否有信审特殊签约前提/是否有法务特殊签约前提 发起岗及商务经办可编辑，其他环节只读
  if(props.taskDefKey === 'ContractSignFlow_01' || props.taskDefKey === 'ContractSignFlow_03'){
    insThis.voinfo.setValueReadonly('hasSpecialSigningPremise',false)
    insThis.voinfo.setValueReadonly('hasSpecialLegalSigningPremise',false)
  }
  // 是否需信审经办审批  商务经办及后续审批环节可见，仅商务经办可编辑
  if(props.taskDefKey === 'ContractSignFlow_01' || props.taskDefKey === 'ContractSignFlow_01-1' || props.taskDefKey === 'ContractSignFlow_02'){
    insThis.voinfo.setItemVisible('hasCreditExaminerApproval',false)
  } else if(props.taskDefKey === 'ContractSignFlow_03' ){
    insThis.voinfo.setValueReadonly('hasCreditExaminerApproval',false)
    insThis.voinfo.setItemRequired('hasCreditExaminerApproval',true)
  }

  if (props.taskDefKey === 'ContractSignFlow_01') {
    insThis.voinfo.setValueReadonly('notFirstAutoPay',false);
    insThis.voinfo.setValueReadonly('firstAutoPay',false)
  }

  insThis.voinfo.setItemOnChange('hasInitialRegister',(value)=>{
    hasInitialRegisterChangeEvent(value)
  })
  if(props.taskDefKey === 'ContractSignFlow_01'){
    if(insThis.voinfo.getValue('hasInitialRegister') === 'Y'){
      _this.$rest.post("/zd/queryInitRegister", {
        'contractId': props.contractId
      },undefined,"mid").then(result => {
        if (result.data) {
          if(result.data.registerNumber !== insThis.voinfo.getValue('registerNo')){
            hasInitialRegisterChangeEvent(insThis.voinfo.getValue('hasInitialRegister'))
            insThis.voinfo.setValueReadonly('hasInitialRegister',false)
            insThis.voinfo.setItemRequired('registerNo',true)
            insThis.voinfo.setItemRequired('registerCode',true)
          }
        }else {
          hasInitialRegisterChangeEvent(insThis.voinfo.getValue('hasInitialRegister'))
          insThis.voinfo.setValueReadonly('hasInitialRegister',false)
          insThis.voinfo.setItemRequired('registerNo',true)
          insThis.voinfo.setItemRequired('registerCode',true)
        }
      });
    } else {
      hasInitialRegisterChangeEvent(insThis.voinfo.getValue('hasInitialRegister'))
      insThis.voinfo.setValueReadonly('hasInitialRegister',false)
    }
  } else {
    if(insThis.voinfo.getValue('hasInitialRegister') !== 'Y'){
      hasInitialRegisterChangeEvent(insThis.voinfo.getValue('hasInitialRegister'))
    }
  }
}

const pickerFormReady = (pickerVolist) => {
  insThis.pickerVolist = pickerVolist;
  insThis.pickerVolist.setColumnTemplate('fileList',(text,record,index)=>{
    if(text){
      return (<div>
        {text.map(item=><div><a onClick={()=>downloadFile(item)}>{item.fileName}</a></div>)}
      </div>)
    }
  })
}

// TODO 跳转合同台账
const clickContractNo = (record) => {
  _this.$rest
      .get("/contract/verifyContractStage", {
        contractId: insThis.voinfo.getValue("contractId")
      },undefined,"after")
      .then((res) => {
        const data = res.data;
        _this.$flexTabs.open('合同详情', 'After/ContractLedger/ContractDetail', {
          contractApplyId: data.contractApplyId,
          contractStage: data.contractStage,
          contractId: data.contractId,
          supplierId: data.supplierId,
          projManageId: data.projManageId,
          custName: data.custName,
          projNo: data.projNo,
          contractNo: data.contractNo,
          custId: data.custId,
        });

      })
      .catch((error) => {
        // 处理异常
        console.error(error)
        _this.$Message.error(error.message)
      });
}

const hasInitialRegisterChangeEvent = (value)=> {
  if (value === 'Y') {
    insThis.voinfo.setItemVisible('registerNo',true)
    insThis.voinfo.setItemRequired('registerNo',true)
    insThis.voinfo.setItemVisible('registerCode',true)
    insThis.voinfo.setItemRequired('registerCode',true)
    insThis.voinfo.setItemSuffix('registerNo', () => {
      return (
          <DataTablePicker
              dataFormId="contractsign-ZdBasePicker"
              dataReady={pickerFormReady}
              contextPath="mid"
              params={{contractId:props.contractId}}
              pageSize={5}
              title={'选择中登登记记录'}
              onOk={(e, row) => {
                row && insThis.voinfo.setData({
                  registerNo: row.registerNumber,
                  registerCode: row.authorizationCode
                });
              }}
          />
      );
    });
    state.valueTips = {'hasInitialRegister' : ''}
  } else {
    insThis.voinfo.setItemVisible('registerNo',false)
    insThis.voinfo.setItemRequired('registerNo',false)
    insThis.voinfo.setItemVisible('registerCode',false)
    insThis.voinfo.setItemRequired('registerCode',false)
    insThis.voinfo.setValue('registerNo','')
    insThis.voinfo.setValue('registerCode','')
    if(value === 'N'){
      _this.$rest.post('/zd/checkZdBaseInfoExists', {
        'lessorId':insThis.voinfo.getValue('lessorId'),
        'bizType':insThis.voinfo.getValue('bizType'),
        'custId':insThis.voinfo.getValue('custId')
      },undefined,"mid").then(result => {
        if (result.data) {
          insThis.flag = true
          state.valueTips = {'hasInitialRegister' : '匹配到该承租人或该项目进行过中登初始登记，请确认。'}
        }else{
          insThis.flag = false;
        }
      });
    }
  }
}

const saveData = (cb) => {
  return insThis.voinfo.saveData();
}

const saveWithoutValidate = (cb) => {
  return insThis.voinfo.saveWithoutValidate();
}

const getData = (cb) => {
  return insThis.voinfo.getData();
}

const render = () => {
  return <div>
    <DetailInfo
        dataFormId="contractsign-ContractBaseInfo"
        dataReady={dataReady}
        valueTips={state.valueTips}
        formReady={formReady}
        reading={props.readOnly}
        contextPath="mid"
        saveMessageEnable={false}
        params={{
          contractApplyId: props.contractApplyId
        }}
    />
  </div>;
}
defineExpose(({
  saveData,
  saveWithoutValidate,
  getData
}))
</script>
<style lang='less'>

</style>
