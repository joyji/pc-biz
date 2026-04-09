<template>
  <component :is='_renderFundRentPlan'></component>
</template>

<script lang="jsx" setup>

import { DatePicker } from '@amix/components';

const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
_this.projManageId  = props.param.projManageId 
_this.relationType  = props.param.relationType 
_this.relationId  = props.param.relationId 
_this.pushProjAmt  = props.param.pushProjAmt 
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

const formReady = (voList) => {
  _this.voList = voList
}

const dataReady = (voList) => {
  state.initReady = true;
  setEdit();
}

const pushTotalPeriod = (totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod)=>{
    //租金计期方式 
  // equal_period.0 等期  
  // equal_period.1 不等期
  // let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式 
  // rate_form.1 明示
  // rate_form.2 隐含
  // let interestRateForms = _this.voInfo.getValue('interestRateForms');
  //租金计算方式
  // rent_calc_type.1 等额本金
  // rent_calc_type.2 等额租金
  // rent_calc_type.3 自定义租金
  // rent_calc_type.4 自定义本金
  // let rentCalculationMethod = _this.voInfo.getValue('rentCalculationMethod');
  state.totalPeriod = totalPeriod
  state.rentalPeriodMethod = rentalPeriodMethod
  state.interestRateForms = interestRateForms
  state.rentCalculationMethod = rentCalculationMethod
  state.rentStartingDate = rentStartingDate
  state.rentRedemptionMethod = rentRedemptionMethod

  if(!state.initReady){return;}
  let data = _this.voList.getData();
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
        relationId:_this.relationId,
        relationType:_this.relationType})
    }
    _this.voList.addRows(add);
    _this.voList.saveWithoutValidate().then(()=>{
      _this.voList.refresh()
    }).catch(()=>{
      _this.voList.refresh()
    });
    
  }
  if(len>totalPeriod){
    let remove = [];
    for(let index = len;index > totalPeriod;index--){
      remove.push(data[(index-1)])
    }
    _this.voList.saveWithoutValidate().then(()=>{
      _this.voList.deleteRows(remove, false).then(()=>{
        _this.voList.refresh()
      }).catch(()=>{
        _this.voList.refresh()
      });
    }).catch(()=>{
      _this.voList.refresh()
    });
   
  }
}

// 设置不可选的日期
const disabledDate = (current) => {
  return current &&current<dayjs(state.rentStartingDate).endOf('day').subtract(1, 'day')
}

const setEdit = ()=>{
  if(!state.readOnly) {
    let data = _this.voList.getData();
    if (data.length > 0) {
      _this.voList.setCellReadOnly(data.map(x => {
        return x.__key
      }), ['rentPaymentDate', 'rentalAmt', 'principalAmt'])
      //列表可编辑
      if ('equal_period.1' == state.rentalPeriodMethod) {// 不等期 租金支付日可编辑
        _this.voList.setColumnRequired('rentPaymentDate', true)

        //TODO 设置租金支付日 必输
        _this.voList.setCellEdit(data.map(x => {return x.__key}), ['rentPaymentDate']);

        if ('period_type.0'===state.rentRedemptionMethod) {
          if(_this.voList&&_this.voList.getData()&&_this.voList.getData().length>0){
            let firstRow = _this.voList.getData()[0];
            firstRow.rentPaymentDate=state.rentStartingDate;
            _this.voList.setCellReadOnly([firstRow.__key],['rentPaymentDate'])
          }
        } else {
          if(_this.voList&&_this.voList.getData()&&_this.voList.getData().length>0){
            let firstRow = _this.voList.getData()[0];
            _this.voList.setCellEdit([firstRow.__key],['rentPaymentDate'])
          }
          _this.voList.setColumnTemplate('rentPaymentDate',(text,record)=>{
            return <DatePicker disabledDate = {disabledDate} value={text} onChange={text=>{
              record.rentPaymentDate = text
            }}/>
          })
        }
      } else {
        _this.voList.setColumnRequired('rentPaymentDate', false)
        _this.voList.setColumnTemplate('rentPaymentDate',null)
      }
      // 【自定义本金】：【本金金额】从不可编辑变成可编辑，如原来有值保留原来值
      if ('rent_calc_type.4' == state.rentCalculationMethod) {//明示
        _this.voList.setCellEdit(data.map(x => {
          return x.__key
        }), ['principalAmt']);
      }
      // 【自定义租金】：【租金金额】从不可编辑变成可编辑，如原来有值保留原来值
      if ('rent_calc_type.3' == state.rentCalculationMethod) {//隐含
        _this.voList.setCellEdit(data.map(x => {
          return x.__key
        }), ['rentalAmt']);
      }
      _this.voList.setCellEdit(data.map(x => {
        return x.__key
      }), ['receiptBillAmt', 'ticketRemainingTerm']);
      setFirstRowRealOnly();
    }
  }
}
const setFirstRowRealOnly = ()=>{
  if(_this.voList&&_this.voList.getData()&&_this.voList.getData().length>0){
    let firstRow = _this.voList.getData()[0];
    _this.voList.setCellReadOnly([firstRow.__key],['receiptBillAmt','ticketRemainingTerm'])
  }
}

const getSave = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voList.saveWithoutValidate()]).then(r=>{
      _this.voList.refresh()
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voList.saveData()]).then(r=>{
      _this.voList.refresh()
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}


const deleteFundRentPlan = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const refresh = () => {
  return _this.voList.refresh()
}

const _renderFundRentPlan = () => {
  return (
      <DataTable
      noCard
         dataFormId="credit-CopyFundRentPlan"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={0}
        scroll={{x:1100,y:470}}
         contextPath={'pre'}
         enableTotal
         params={{
            relationType:props.param.relationType,
            relationId:props.param.relationId}}
        reading={state.readOnly}     />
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

