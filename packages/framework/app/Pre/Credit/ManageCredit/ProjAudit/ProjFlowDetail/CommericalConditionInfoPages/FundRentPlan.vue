<template>
  <component :is='_renderFundRentPlan'></component>
</template>

<script lang="jsx" setup>

import { DatePicker } from '@amix/components';

const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy

let insThis = {}

insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.pushProjAmt  = props.param.pushProjAmt 
const state = reactive({
    readOnly:props.reading,
    initReady:false,
    totalPeriod:null,
    rentalPeriodMethod:null,
    interestRateForms:null,
    rentCalculationMethod:null,
    rentStartingDate:null,
    rentRedemptionMethod:null,
})
onUnmounted(()=>{

})
const formReady = (voList) => {
  insThis.voList = voList
  insThis.voList.setColumnWidth(['rentList'],'50px');
}

const dataReady = (voList) => {
  state.initReady = true;
  setEdit();
}

const pushTotalPeriod = (totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod)=>{
    //租金计期方式 
  // equal_period.0 等期  
  // equal_period.1 不等期
  // let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式 
  // rate_form.1 明示
  // rate_form.2 隐含
  // let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  //租金计算方式
  // rent_calc_type.1 等额本金
  // rent_calc_type.2 等额租金
  // rent_calc_type.3 自定义租金
  // rent_calc_type.4 自定义本金
  // let rentCalculationMethod = insThis.voInfo.getValue('rentCalculationMethod');
  state.totalPeriod = totalPeriod
  state.rentalPeriodMethod = rentalPeriodMethod
  state.interestRateForms = interestRateForms
  state.rentCalculationMethod = rentCalculationMethod
  state.rentStartingDate = rentStartingDate
  state.rentRedemptionMethod = rentRedemptionMethod

  if(!state.initReady){return;}
  let data = insThis.voList.getData();
  let len = data.length;
  if(props.reading==true){return;}
  
  setEdit();
  if('rent_calc_type.1'==rentCalculationMethod ||'rent_calc_type.2'==rentCalculationMethod ||null == rentCalculationMethod){
    //列表不可编辑
    return;
  }
  
  if(data&&len==totalPeriod){
    return;
  }
  
  if(len<totalPeriod){
    let add = []
    for(let index = len ;index < totalPeriod ;index++){
      add.push({
        id:null,
        isDeleted:0,
        rentList:(index+1),
        relationId:insThis.relationId,
        relationType:insThis.relationType})
    }
    insThis.voList.addRows(add);
    insThis.voList.saveWithoutValidate().then(()=>{
      insThis.voList.refresh()
    }).catch(()=>{
      insThis.voList.refresh()
    });
    
  }
  if(len>totalPeriod){
    let remove = [];
    for(let index = len;index > totalPeriod;index--){
      remove.push(data[(index-1)])
    }
    insThis.voList.saveWithoutValidate().then(()=>{
      insThis.voList.deleteRows(remove, false).then(()=>{
        insThis.voList.refresh()
      }).catch(()=>{
        insThis.voList.refresh()
      });
    }).catch(()=>{
      insThis.voList.refresh()
    });
   
  }
  
}

// 设置不可选的日期
const disabledDate = (current) => {
  return current &&current<dayjs(state.rentStartingDate).endOf('day').subtract(1, 'day')
}

const setEdit = ()=>{
  if(!state.readOnly){
    let data = insThis.voList.getData();
    if(data.length>0){
      insThis.voList.setCellReadOnly(data.map(x=>{return x.__key}),['rentPaymentDate','rentalAmt','principalAmt'])
    //列表可编辑
    if('equal_period.1'==state.rentalPeriodMethod){// 不等期 租金支付日可编辑
      insThis.voList.setColumnRequired('rentPaymentDate',true)
      insThis.voList.setCellEdit(data.map(x=>{return x.__key}), ['rentPaymentDate']);

      if ('period_type.0'===state.rentRedemptionMethod) {
        if(insThis.voList&&insThis.voList.getData()&&insThis.voList.getData().length>0){
          let firstRow = insThis.voList.getData()[0];
          firstRow.rentPaymentDate=state.rentStartingDate;
          insThis.voList.setCellReadOnly([firstRow.__key],['rentPaymentDate'])
        }
      } else {
        if(insThis.voList&&insThis.voList.getData()&&insThis.voList.getData().length>0){
          let firstRow = insThis.voList.getData()[0];
          insThis.voList.setCellEdit([firstRow.__key],['rentPaymentDate'])
        }
        insThis.voList.setColumnTemplate('rentPaymentDate',(text,record)=>{
          return <DatePicker disabledDate = {disabledDate} value={text} onChange={text=>{
            record.rentPaymentDate = text
          }}/>
        })
      }
    }else{
      insThis.voList.setColumnRequired('rentPaymentDate',false)
      insThis.voList.setColumnTemplate('rentPaymentDate',null)
    }
    // 【自定义本金】：【本金金额】从不可编辑变成可编辑，如原来有值保留原来值
    if('rent_calc_type.4'==state.rentCalculationMethod){//明示
      insThis.voList.setCellEdit(data.map(x=>{return x.__key}), ['principalAmt']);
    }
    // 【自定义租金】：【租金金额】从不可编辑变成可编辑，如原来有值保留原来值
    if('rent_calc_type.3'==state.rentCalculationMethod){//隐含
      insThis.voList.setCellEdit(data.map(x=>{return x.__key}), ['rentalAmt']);
    }
    insThis.voList.setCellEdit(data.map(x=>{return x.__key}), ['receiptBillAmt','ticketRemainingTerm']);
    setFirstRowRealOnly();
    }
  }

}
const setFirstRowRealOnly = ()=>{
  if(insThis.voList&&insThis.voList.getData()&&insThis.voList.getData().length>0){
    let firstRow = insThis.voList.getData()[0];
    insThis.voList.setCellReadOnly([firstRow.__key],['receiptBillAmt','ticketRemainingTerm'])
  }
}

const getSave = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voList.saveWithoutValidate()]).then(r=>{
      insThis.voList.refresh()
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    // Promise.all([validateListNum(),insThis.voList.saveData()]).then(r=>{
    Promise.all([insThis.voList.saveData()]).then(r=>{
      insThis.voList.refresh()
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}


const validateListNum = () =>{
  return new Promise((resovle,reject)=>{
    if(insThis.voList.getData().length<1){
      reject('租金计划列表为空，请先进行租金测算！')
    }else{
      resovle()
    }
  })
}


const deleteFundRentPlan = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const refresh = () => {
  return insThis.voList.refresh()
}

const _renderFundRentPlan = () => {
  return (
      <DataTable
      noCard
         dataFormId="credit-FundRentPlan"
         formReady={formReady}
         dataReady={dataReady}
         enableTotal
         pageSize={0}
         scroll={{x:1100,y:470}}
         //hiddenSerial={false}
         params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId,
            taskDefKey:props.param?.workflowTask?.taskDefKey}}
        reading={state.readOnly}
        contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  refresh,
  pushTotalPeriod,
  getSave,
  beforeSubmit
})
</script>
<style lang='less'>
</style>

