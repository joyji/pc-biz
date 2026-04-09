<template>
  <component :is='_renderCalculateInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import numeral from "numeral";
import {nextTick, onUnmounted} from "vue";

const props = defineProps(["param","reading",  'compareL','compareR','compareId','showDiff','compare','originalContractApplyId','ready'])
let _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.getCalculateInfo = props.param.getCalculateInfo
insThis.savePaymentInfo = props.param.savePaymentInfo
insThis.putLeaseTerm = props.param.putLeaseTerm
insThis.bizType = props.param.bizType

const state = reactive({
    readOnly:props.reading,
    refresh:false,
    isReady:false,
})

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voInfo) => {
  insThis.voInfo = voInfo
  //insThis.voInfo.setItemVisible('otherExpenditure',false)
  insThis.voInfo.addValidate('amtPositive', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null||parseFloat(value) > 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须为正数'
        })
        
      }
    })
  });
  insThis.voInfo.addValidate('totalPeriod', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null||(parseFloat(value) > 0&&parseFloat(value)<100)) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须为小于100的正数'
        })
        
      }
    })
  });

  insThis.voInfo.addValidate('amtZeroAndPos', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null||parseFloat(value) >= 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '不能为负数'
        })
        
      }
    })
  });


  insThis.voInfo.addValidate('checkPremiumIncome', (value, object) => {
    return new Promise((resolve, reject) => {
      let insuranceCostCalculation = insThis.voInfo.getValue('insuranceCostCalculation');
      if (insuranceCostCalculation === '2'){
        if (value==null||parseFloat(value) > 0) {
          resolve({passed:true})
        }else{
          resolve({
            passed: false,
            message: '必须大于0'
          })
        }
      }else {
        resolve({passed:true})
      }

    })
  });

  insThis.voInfo.addValidate('extraFeeZeroAndPos', (value, object) => {
    return new Promise((resolve, reject) => {

      if (value==null||parseFloat(value) >= 0) {
        //第三方咨询服务费、销售服务费、供应商贴息有且仅只能有一个大于0
        //第三方咨询服务费比例
        let thirdPartyConsultingServiceFeeRatio = insThis.voInfo.getValue('thirdPartyConsultingServiceFeeRatio');
        if(thirdPartyConsultingServiceFeeRatio==null){
          thirdPartyConsultingServiceFeeRatio=0;
        }
        //销售服务费比例
        let salesServiceChargeRatio = insThis.voInfo.getValue('salesServiceChargeRatio');
        if(salesServiceChargeRatio==null){
          salesServiceChargeRatio=0;
        }
        //供应商贴息比例
        let supplierDiscountRatio = insThis.voInfo.getValue('supplierDiscountRatio');
        if(supplierDiscountRatio==null){
          supplierDiscountRatio=0;
        }
        let sum = numeral(thirdPartyConsultingServiceFeeRatio).add(salesServiceChargeRatio).add(supplierDiscountRatio).value()
        if(sum!=thirdPartyConsultingServiceFeeRatio
          &&sum!=salesServiceChargeRatio
          &&sum!=supplierDiscountRatio
        ){
          resolve({
            passed: false,
            message: '第三方咨询服务费、销售服务费、供应商贴息有且仅只能有一个大于0'
          })
        }else{
          resolve({passed:true})
        }
        
      }else{
        resolve({
          passed: false,
          message: '不能为负数'
        })
        
      }
    })
  });


  insThis.voInfo.addValidate('beforeToday', (value, object) => {
    
    return new Promise((resolve, reject) => {
      let today = new Date();
      today.setHours(0,0,0,0);
      if (value==null||Date.parse(value)<=today.getTime()) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须小于等于当前日期'
        })
        
      }
    })
  });

  insThis.voInfo.addValidate('afterToday', (value, object) => {
    
    return new Promise((resolve, reject) => {
      let today = new Date();
      today.setHours(0,0,0,0);
      if (value==null||(Date.parse(value) )>=today.getTime()) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须大于等于当前日期'
        })
        
      }
    })
  });

  insThis.voInfo.setItemOnChange('projAmt',projAmtOnchange);
  insThis.voInfo.setItemOnChange('downPaymentRatio',downPaymentRatioOnchange);
  insThis.voInfo.setItemOnChange('rentalPeriodMethod',()=>{rentalPeriodMethodOnchange();watchBreathRegulationMode();pusFundListInfo();});
  insThis.voInfo.setItemOnChange('yearsRent',yearsRentOnchange);
  insThis.voInfo.setItemOnChange('leaseTerm',leaseTermOnchange);
  insThis.voInfo.setItemOnChange('lesseeDepositRatio',lesseeDepositRatioOnchange);
  insThis.voInfo.setItemOnChange('thirdPartyMarginRatio',thirdPartyMarginRatioOnchange);
  insThis.voInfo.setItemOnChange('tenantConsultingServiceFeeRatio',tenantConsultingServiceFeeRatioOnchange);
  insThis.voInfo.setItemOnChange('thirdPartyConsultingServiceFeeRatio',thirdPartyConsultingServiceFeeRatioOnchange);
  insThis.voInfo.setItemOnChange('salesServiceChargeRatio',salesServiceChargeRatioOnchange);
  insThis.voInfo.setItemOnChange('supplierDiscountRatio',supplierDiscountRatioOnchange);
  insThis.voInfo.setItemOnChange('rentByTicket',rentByTicketOnchange);
  insThis.voInfo.setItemOnChange('rentRedemptionMethod',rentRedemptionMethodOnchange);
  insThis.voInfo.setItemOnChange('prePaymentBuckle',prePaymentBuckleOnchange);
  insThis.voInfo.setItemOnChange('afterPaymentBuckle',afterPaymentBuckleOnchange);
  insThis.voInfo.setItemOnChange('interestRateForms',()=>{interestRateFormsOnchange();watchBreathRegulationMode();pusFundListInfo();changeAnnualInterestRate();});
  insThis.voInfo.setItemOnChange('rentCalculationMethod',()=>{rentCalculationMethodOnChange();watchBreathRegulationMode();pusFundListInfo();});
  insThis.voInfo.setItemOnChange('insuranceCostCalculation',insuranceCostCalculationOnchange);
  insThis.voInfo.setItemOnChange('totalPeriod',()=>{
    pusFundListInfo();
  });
  
}
const dataReady = (voInfo) => {
  state.isReady = true;
  insThis.voInfo = voInfo
  props.ready&&props.ready()
  insThis.voInfo.setItemDict('insuranceCostCalculation', insThis.voInfo.getDictItems('insuranceCostCalculation').filter(item=>item.code!=='6'))
  insThis.voInfo.setItemDict('prePaymentBuckle', insThis.voInfo.getDictItems('prePaymentBuckle').filter(item=>['1','2','3','4','5','6','7','9','10'].contains(item.code)))
  let id = insThis.voInfo.getValue("id");
  if(!id){
    insThis.voInfo.setValue('relationType', insThis.relationType)
    insThis.voInfo.setValue('relationId', insThis.relationId)
  }
  let leaseTerm = insThis.voInfo.getValue('leaseTerm');
  //20241221 fix by ex-changguogen putLeaseTerm是个方法 修改原因：测算后出具页面报错
  insThis.putLeaseTerm&&insThis.putLeaseTerm(leaseTerm);

  const taskDefKey = props.param.workflowTask?.taskDefKey;
  // 发起岗、05 商务经办、05-1 商务经办导师
  const taskDefList = ['ContractIssueFlow_01', 'ContractIssueFlow_05', 'ContractIssueFlow_05-1','ContractChangeFlow_01', 'ContractChangeFlow_05', 'ContractChangeFlow_05-1'];

  if (taskDefList.includes(taskDefKey)) {
    insThis.voInfo.setValueReadonly('otherExpenditure',false);
  }
  else {
    insThis.voInfo.setValueReadonly('otherExpenditure',true);
  }


  projAmtOnchange();
  rentalPeriodMethodOnchange();
  yearsRentOnchange();
  rentByTicketOnchange();
  rentRedemptionMethodOnchange();
  interestRateFormsOnchange();
  watchmodeOfInterest();
  watchRentCalculationMethod();
  rentCalculationMethodOnChange();
  props.param.pushProjAmt&&props.param.pushProjAmt(insThis.relationType + insThis.relationId,insThis.voInfo.getValue('projAmt'));
  insuranceCostCalculationOnchange();
  initOneTimeInv();
  props.param.getCalculateInfo&&props.param.getCalculateInfo(insThis.voInfo.getValue('projAmt'),insThis.voInfo.getValue('prePaymentBuckle'))
}

const valiExtraFees = ()=>{
  nextTick(()=>{
            insThis.voInfo.validateItem('thirdPartyConsultingServiceFeeRatio')
            insThis.voInfo.validateItem('salesServiceChargeRatio')
            insThis.voInfo.validateItem('supplierDiscountRatio')
          })
}

const pusFundListInfo =()=>{
  let totalPeriod = insThis.voInfo.getValue('totalPeriod');
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  let rentCalculationMethod = insThis.voInfo.getValue('rentCalculationMethod');
  props.param.totalPeriodChange && props.param.totalPeriodChange(totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod);
}

//调息方式
const watchBreathRegulationMode = ()=>{
  if(props.reading){return;}
  //租金计期方式 
  // equal_period.0 等期  
  // equal_period.1 不等期
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式 
  // rate_form.1 明示
  // rate_form.2 隐含
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  //租金计算方式
  // rent_calc_type.1 等额本金
  // rent_calc_type.2 等额租金
  // rent_calc_type.3 自定义租金
  // rent_calc_type.4 自定义本金
  let rentCalculationMethod = insThis.voInfo.getValue('rentCalculationMethod');
  //调息方式
  // rate_adjust_type.1 	明示利率等额租金
  // rate_adjust_type.2 	明示利率等额本金
  // rate_adjust_type.3   按金额调息
  // rate_adjust_type.4 	按比例调息
  // rate_adjust_type.5   固定本金按日调息

//   （１）租金计期方式为等期，租金计算方式为等额租金，且利率表现形式为明示利率，则调息方式码值及默认【明示利率等额租金】；
  if('equal_period.0'==rentalPeriodMethod//等期
    && 'rent_calc_type.2'==rentCalculationMethod //等额租金
    && 'rate_form.1'== interestRateForms //明示利率
  ){
    //明示利率等额租金
    insThis.voInfo.setValue('breathRegulationMode','rate_adjust_type.1');
  }
// （２）租金计期方式为等期，租金计算方式为等额本金，且利率表现形式为明示利率，则调息方式码值及默认【明示利率等额本金】；
  if('equal_period.0'==rentalPeriodMethod //等期
    &&'rent_calc_type.1'==rentCalculationMethod //等额本金
    && 'rate_form.1'== interestRateForms //明示利率
  ){
    //明示利率等额本金
    insThis.voInfo.setValue('breathRegulationMode','rate_adjust_type.2');
  }
// （３）租金计期方式为不等期，租金计算方式为自定义本金，且利率表现形式为明示利率，则调息方式码值及默认【固定本金按日调息】；
  if('equal_period.1'==rentalPeriodMethod //不等期
    &&'rent_calc_type.4'==rentCalculationMethod //自定义本金
    &&'rate_form.1'== interestRateForms //明示利率
  ){
    //固定本金按日调息
    insThis.voInfo.setValue('breathRegulationMode','rate_adjust_type.5');
  }
// （４）租金计期方式为等期，租金计算方式为等额租金，利率表现形式为隐含利率，则调息方式码值及默认【按金额调息】；
  if('equal_period.0'==rentalPeriodMethod //等期
      && 'rent_calc_type.2'==rentCalculationMethod //等额租金
      && 'rate_form.2'==interestRateForms //隐含利率
  ){
    //按金额调息
    insThis.voInfo.setValue('breathRegulationMode','rate_adjust_type.3');
  }
// 利率表现形式=隐含利率，且租金计算方式=自定义租金时，码值及默认【按比例调息】；
  if('rate_form.2'==interestRateForms //隐含利率
    &&'rent_calc_type.3'==rentCalculationMethod
  ){
    //按比例调息
    insThis.voInfo.setValue('breathRegulationMode','rate_adjust_type.4');
  }
}

//直租本金期初一次性开票
const initOneTimeInv = ()=>{
    //业务部门=普惠创新 业务类型=直租 默认=是  可以修改
    // 业务部门≠普惠创新 业务类型=直租 默认=否  可以修改
    // 非直租  只能为否  不可修改
    let isDirect = (insThis.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(insThis.bizType)
    let oneTimeInvoice = insThis.voInfo.getValue('oneTimeInvoice');
    let isPuhui = props.param.bizDirectionBig === '02';
    if(isDirect){
      //insThis.voInfo.setValueReadonly('oneTimeInvoice',false);
      if(!oneTimeInvoice){
        if(isPuhui){
          insThis.voInfo.setValue('oneTimeInvoice','Y');
        }else{
          insThis.voInfo.setValue('oneTimeInvoice','N');
        }
      }
      
    }else{
      insThis.voInfo.setValueReadonly('oneTimeInvoice',true);
      insThis.voInfo.setValue('oneTimeInvoice','N');
    }

}

//保险费用计算方式
const insuranceCostCalculationOnchange = ()=>{
  //保险费用计算方式=我司自行购买/我司代办时，展示出租人保险费用
  //保险费用计算方式=我司自行购买/我司代办时，展示该字段，否则不展示该字段（且字段值为0）；
  // 字段值为系统自动测算，计算公式：

  // 合同出具/合同变更流程，可以修改保险购买方式，修改以后，对应的投保比例和金额联动。
  // 我司购买/我司待办/客户自保（提供保单）——投保比例默认100%；
  // 客户自主决定——投保比例默认0%
  // 客户自保（不提供保单）——不更新投保比例
  let insuranceCostCalculation = insThis.voInfo.getValue('insuranceCostCalculation');
  if(['1','2','3'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValue('insuranceRatio',1);
  }else if(['5'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValue('insuranceRatio',0);
  }

  insuranceRatioOnchange();


  if(['1','2','3'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValueReadonly('lessorInsuranceCosts',true);
    if(props.reading){return;}
    lessorInsuranceCostsCal()
  }else if(['5'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValueReadonly('lessorInsuranceCosts',true);
    if(props.reading){return;}
    insThis.voInfo.setValue('lessorInsuranceCosts',0);
  }


  // if(['1','2','3'].contains(insuranceCostCalculation)){
  //   insThis.voInfo.setValue('insuranceRatio',1);
  //   insThis.voInfo.setValueReadonly('insuranceRatio',true);
  // }else if(['4'].contains(insuranceCostCalculation)){
  //   insThis.voInfo.setValue('insuranceRatio',0);
  //   insThis.voInfo.setValueReadonly('insuranceRatio',true);
  // } else {
  //   insThis.voInfo.setValueReadonly('insuranceRatio',false);
  // }

}

//计算出租人保险费用
const lessorInsuranceCostsCal = ()=>{
  if(props.reading){return;}
  //保险费用计算方式=我司自行购买/我司代办时，展示出租人保险费用
  let insuranceCostCalculation = insThis.voInfo.getValue('insuranceCostCalculation');
  if(!['1','2','3','5'].contains(insuranceCostCalculation)){return;}
  //投保金额
  let insuranceAmt = insThis.voInfo.getValue('insuranceAmt');
  if(!insuranceAmt){return;}
  //租赁期限
  let leaseTerm = insThis.voInfo.getValue('leaseTerm');
  if(!leaseTerm){return;}
  // 【出租人保险费用】=【机损险费用】+【财产险费用】
  // 【机损险费用】=投保金额×机损险年费率*【期限（月）/12】；四舍五入保留2位小数；
  // 【财产险费用】=投保金额×财产险年费率*【期限（月）/12】；四舍五入保留2位小数；
  let macYearRate = insThis.voInfo.getValue('macYearRate');
  let assYearRate = insThis.voInfo.getValue('assYearRate');
  let maCost = parseFloat(numeral(insuranceAmt).multiply(macYearRate).multiply(leaseTerm).divide(12).value().toFixed(2));
  let asCost = parseFloat(numeral(insuranceAmt).multiply(assYearRate).multiply(leaseTerm).divide(12).value().toFixed(2));
  let totalCost = parseFloat(numeral(maCost).add(asCost).value().toFixed(2));
  insThis.voInfo.setValue('lessorInsuranceCosts',totalCost);
}

//计息方式
const watchmodeOfInterest = () =>{
  if(props.reading){return;}
  // interest_calc_unit.0 按期计息
  // interest_calc_unit.1 按日计息
  // 租金计期方式 = 不等期 时，默认按日计息，不可修改

  //计息方式
  let modeOfInterest = insThis.voInfo.getValue('modeOfInterest');
  //租金计期方式
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  //不等期
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  if('equal_period.1'==rentalPeriodMethod){
    insThis.voInfo.setValue('modeOfInterest','interest_calc_unit.1');
    insThis.voInfo.setValueReadonly('modeOfInterest',true);
  }
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    // 租金计期方式 = 等期 且 利率表现形式=隐含利率 时，默认按期计息，不可修改
    if('rate_form.2'== interestRateForms){//隐含
      insThis.voInfo.setValue('modeOfInterest','interest_calc_unit.0');
      insThis.voInfo.setValueReadonly('modeOfInterest',true);
    }

    // 租金计期方式 = 等期 时，若 利率表现形式=明示利率 ，默认按期计息，可修改
    if('rate_form.1'== interestRateForms){//明示
      insThis.voInfo.setValueReadonly('modeOfInterest',true);
    }

  }
}

//是否展示每期租金
const watchRentPerPeriod = () =>{
  let rentCalculationMethod = insThis.voInfo.getValue('rentCalculationMethod');
  //租金计期方式
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  //租金计算方式=等额租金且 利率表现形式=隐含利率时 每期租金展示
  if(('rate_form.2'== interestRateForms)
    &&('rent_calc_type.2'==rentCalculationMethod)
  ){
      insThis.voInfo.setValueReadonly('rentPerPeriod',true);
      insThis.voInfo.setItemRequired('rentPerPeriod',true);
  }else{
    insThis.voInfo.setValueReadonly('rentPerPeriod',true);
    insThis.voInfo.setItemRequired('rentPerPeriod',false);
    if(props.reading){return;}
    insThis.voInfo.setValue('rentPerPeriod',null);
    nextTick(()=>{
      insThis.voInfo.validateItem('rentPerPeriod')
    })
  }
}

//租金计算方式
const rentCalculationMethodOnChange = () =>{
 
  let rentCalculationMethod = insThis.voInfo.getValue('rentCalculationMethod');
  if(rentCalculationMethod==null){
    return;
  }
  //租金计期方式
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
 
  watchRentPerPeriod();
  // ③	租金计期方式=等期 且利率表现形式=明示利率时，可选项为 等额租金/等额本金 ，默认等额租金，可修改；
  // ④	租金计期方式=等期 且利率表现形式=隐含利率时，可选项为 等额租金/自定义租金 ，默认等额租金，可修改；
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    if('rate_form.1'== interestRateForms){//明示

      if(!('rent_calc_type.1'==rentCalculationMethod
        ||'rent_calc_type.2'==rentCalculationMethod)){
          insThis.voInfo.setValue('rentCalculationMethod',null);
        nextTick(()=>{
          _this.$Message.error('租金计期方式=等期 且利率表现形式=明示利率时 只能选择 等额租金/等额本金');
        })
      }

    }
    if('rate_form.2'== interestRateForms){//隐含

      if(!('rent_calc_type.2'==rentCalculationMethod
        ||'rent_calc_type.3'==rentCalculationMethod)){
          insThis.voInfo.setValue('rentCalculationMethod',null);
        nextTick(()=>{
          _this.$Message.error('租金计期方式=等期 且利率表现形式=隐含利率时 只能选择 等额租金/自定义租金');
        })
      }
    }
    
  }
}

//监听 可使租金计算方式改变的事件
const watchRentCalculationMethod = ()=>{
  if(props.reading){return;}
  // ①	租金计期方式=不等期 且利率表现形式=明示利率时，默认为自定义本金，不可修改；
  // ②	租金计期方式=不等期 且利率表现形式=隐含利率时，默认为自定义租金，不可修改
  // ③	租金计期方式=等期 且利率表现形式=明示利率时，可选项为 等额租金/等额本金 ，默认等额租金，可修改；
  // ④	租金计期方式=等期 且利率表现形式=隐含利率时，可选项为 等额租金/自定义租金 ，默认等额租金，可修改；
  // rent_calc_type.1 等额本金
  // rent_calc_type.2 等额租金
  // rent_calc_type.3 自定义租金
  // rent_calc_type.4 自定义本金
  //租金计期方式
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  let allDict = insThis.voInfo.getDictItems('RentCalculationMethodDict');
  insThis.voInfo.setItemDict('rentCalculationMethod',()=>{
        return allDict;
  })
  //不等期
  if('equal_period.1'==rentalPeriodMethod){
    if('rate_form.1'== interestRateForms){//明示
      insThis.voInfo.setValue('rentCalculationMethod','rent_calc_type.4');
      insThis.voInfo.setValueReadonly('rentCalculationMethod',true);
    }
    if('rate_form.2'== interestRateForms){//隐含
      insThis.voInfo.setValue('rentCalculationMethod','rent_calc_type.3');
      insThis.voInfo.setValueReadonly('rentCalculationMethod',true);
    }
  }
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    let rentCalculationMethod = insThis.voInfo.getValue('rentCalculationMethod');
    if('rate_form.1'== interestRateForms){//明示
      insThis.voInfo.setItemDict('rentCalculationMethod',()=>{
        return allDict.filter(item => ['rent_calc_type.1', 'rent_calc_type.2'].contains(item.code));
      })
      if('rent_calc_type.3'==rentCalculationMethod
        ||'rent_calc_type.4'==rentCalculationMethod
        ||null==rentCalculationMethod
      ){
        insThis.voInfo.setValue('rentCalculationMethod','rent_calc_type.2');
      }
      // insThis.voInfo.setValueReadonly('rentCalculationMethod',false);

    }
    if('rate_form.2'== interestRateForms){//隐含
      insThis.voInfo.setItemDict('rentCalculationMethod',()=>{
        return allDict.filter(item => ['rent_calc_type.2', 'rent_calc_type.3'].contains(item.code));
      })
      if('rent_calc_type.1'==rentCalculationMethod
        ||'rent_calc_type.4'==rentCalculationMethod
        ||null==rentCalculationMethod
      ){
      insThis.voInfo.setValue('rentCalculationMethod','rent_calc_type.2');
      }
      // insThis.voInfo.setValueReadonly('rentCalculationMethod',false);
    }
    
  }
  

}


//利率表现形式
const interestRateFormsOnchange = ()=>{
  
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  if('rate_form.1'== interestRateForms){//明示
    insThis.voInfo.setItemRequired('annualInterestRate', true);
    if(props.reading){return;}
    insThis.voInfo.setValueReadonly('annualInterestRate',true);
  }
  if('rate_form.2'== interestRateForms){//隐含
    insThis.voInfo.setItemRequired('annualInterestRate', false);
    nextTick(()=>{
      insThis.voInfo.validateItem('annualInterestRate')
    })
    insThis.voInfo.setValueReadonly('annualInterestRate',true);
  }
  watchRentCalculationMethod();
  watchmodeOfInterest();
  watchRentPerPeriod();
}

const changeAnnualInterestRate = ()=>{
  if(props.reading){return;}
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  if('rate_form.2'== interestRateForms){//隐含
    
    insThis.voInfo.setValueReadonly('annualInterestRate',true);
    nextTick(()=>{
      //insThis.voInfo.setValue('annualInterestRate',null);
      insThis.voInfo.validateItem('annualInterestRate')
    })
  }
}

//后收款项
const afterPaymentBuckleOnchange = ()=>{
  if(props.reading){return;}
  let prePaymentBuckle = insThis.voInfo.getValue('prePaymentBuckle');
  //若前期款坐扣中已有该选项，则【后收款项】中不可改该选项
  let afterPaymentBuckle = insThis.voInfo.getValue('afterPaymentBuckle');
  if(prePaymentBuckle!=null
    &&prePaymentBuckle.split(',').contains(afterPaymentBuckle)){
    nextTick(()=>{
        insThis.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('前期款坐扣中已有该选项，【后收款项】中不可改该选项');
      })
  }

  // 选择后，系统校验该码值对应的款项金额是否大于0，若为否则提示“请先录入XXX款项金额！“，XX为选定的字段码值；
  if('6'==afterPaymentBuckle){
    //供应商贴息
    let supplierDiscountRatioAmt = insThis.voInfo.getValue('supplierDiscountRatioAmt');
    if(!supplierDiscountRatioAmt){
      nextTick(()=>{
        insThis.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入供应商贴息款项金额！');
      })
    }
  }
  if('7'==afterPaymentBuckle){
    //销售服务费
    let salesServiceAmt = insThis.voInfo.getValue('salesServiceAmt');
    if(!salesServiceAmt){
      nextTick(()=>{
        insThis.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入销售服务费款项金额！');
      })
    }
  }
  if('5'==afterPaymentBuckle){
    //第三方咨询服务费
    let thirdPartyConsultingServiceFee = insThis.voInfo.getValue('thirdPartyConsultingServiceFee');
    if(!thirdPartyConsultingServiceFee){
      nextTick(()=>{
        insThis.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入第三方咨询服务费款项金额！');
      })
    }
  }

}


//前期款坐扣
const prePaymentBuckleOnchange = ()=>{
  if(props.reading){return;}
  let prePaymentBuckle = insThis.voInfo.getValue('prePaymentBuckle');
  
  //若前期款坐扣中已有该选项，则【后收款项】中不可改该选项
  let afterPaymentBuckle = insThis.voInfo.getValue('afterPaymentBuckle');
  if(prePaymentBuckle!=null
  &&prePaymentBuckle.split(',').contains(afterPaymentBuckle)){
    insThis.voInfo.setValue('afterPaymentBuckle',null);
  }

  props.param.getCalculateInfo && props.param.getCalculateInfo(insThis.voInfo.getValue('projAmt'),prePaymentBuckle)
  //8月28日删除此需求
    //则前期款坐扣 勾选第1期租金不可取消，若租金偿还方式为“期末”，则不可勾选第1期租金；
    // let rentRedemptionMethod = insThis.voInfo.getValue('rentRedemptionMethod');
  //   if('period_type.1'==rentRedemptionMethod){//期末
    
  //   if('8'== prePaymentBuckle){
  //     nextTick(()=>{
  //       insThis.voInfo.setValue('prePaymentBuckle',null);
  //       _this.$Message.error('租金偿还方式为“期末”，不可勾选第1期租金');
  //     })
  //   }
  // }

}

const changeInfo= (properties, values, allValues)=>{
  let {thirdPartyConsultingServiceFeeRatio,salesServiceChargeRatio,supplierDiscountRatio} = allValues;
  if (thirdPartyConsultingServiceFeeRatio === 0 || thirdPartyConsultingServiceFeeRatio === null) {
    let afterPaymentBuckle = insThis.voInfo.getValue('afterPaymentBuckle');
    if (afterPaymentBuckle === '5') insThis.voInfo.setValue('afterPaymentBuckle',null);
  }
  if (salesServiceChargeRatio === 0 || salesServiceChargeRatio === null) {
    let afterPaymentBuckle = insThis.voInfo.getValue('afterPaymentBuckle');
    if (afterPaymentBuckle === '7') insThis.voInfo.setValue('afterPaymentBuckle',null);
  }
  if (supplierDiscountRatio === 0 || supplierDiscountRatio === null) {
    let afterPaymentBuckle = insThis.voInfo.getValue('afterPaymentBuckle');
    if (afterPaymentBuckle === '6') insThis.voInfo.setValue('afterPaymentBuckle',null);
  }
}

//租金偿还方式
const rentRedemptionMethodOnchange = ()=>{
  //8月28日删除此需求
  return
  if(props.reading){return;}

  //若租金偿还方式为“期初”，
  //则前期款坐扣 勾选第1期租金不可取消，若租金偿还方式为“期末”，则不可勾选第1期租金；
  
  let rentRedemptionMethod = insThis.voInfo.getValue('rentRedemptionMethod')
  if('period_type.0'==rentRedemptionMethod){//期初
    insThis.voInfo.setValue('prePaymentBuckle','8');
    //insThis.voInfo.setValueReadonly('prePaymentBuckle',true);
  }else{
    let prePaymentBuckle = insThis.voInfo.getValue('prePaymentBuckle');
    if('8'== prePaymentBuckle){
      insThis.voInfo.setValue('prePaymentBuckle',null);
    }
    
    //insThis.voInfo.setValueReadonly('prePaymentBuckle',false);
  }
}

//以票抵租
const rentByTicketOnchange = ()=>{
  //9月3日取消这几个组件在前端得展示
  return;
  let rentByTicket = insThis.voInfo.getValue('rentByTicket')
  if('Y'==rentByTicket){
    insThis.voInfo.setItemVisible('isSilverTicketExpired',true);
    insThis.voInfo.setItemVisible('customerSilverTicketFee',true);
    insThis.voInfo.setItemRequired("isSilverTicketExpired",true);
    if(props.reading){return;}
    insThis.voInfo.setValue('isSilverTicketExpired','N');
  }else{
    insThis.voInfo.setItemVisible('isSilverTicketExpired',false);
    insThis.voInfo.setItemRequired("isSilverTicketExpired",false);
    insThis.voInfo.setItemVisible('customerSilverTicketFee',false);
  }

}

//项目金额
const projAmtOnchange = (value)=>{
  // props.param.pushProjAmt&&props.param.pushProjAmt(insThis.relationType + insThis.relationId,value);
  props.param.getCalculateInfo&&props.param.getCalculateInfo(value,insThis.voInfo.getValue('prePaymentBuckle'))
  //首付比例
  //downPaymentRatioOnchange();
  //投保比例
  insuranceRatioOnchange();
  //承租人保证金比例
  //lesseeDepositRatioOnchange();
  //第三方保证金比例
  //thirdPartyMarginRatioOnchange();
  //承租人咨询服务费比例
  //tenantConsultingServiceFeeRatioOnchange();
  //第三方咨询服务费比例
  //thirdPartyConsultingServiceFeeRatioOnchange();
  //销售服务费比例
  //salesServiceChargeRatioOnchange();
  //供应商贴息比例
  //supplierDiscountRatioOnchange();
  //计算出租人保险金额
  lessorInsuranceCostsCal();
}


//供应商贴息比例
const supplierDiscountRatioOnchange = ()=>{
  return;
  /*if(props.reading){return;}
  let supplierDiscountRatio = insThis.voInfo.getValue('supplierDiscountRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&supplierDiscountRatio){
    let supplierDiscountRatioAmt = numeral(projAmt).multiply(supplierDiscountRatio).value();
    insThis.voInfo.setValue('supplierDiscountRatioAmt',supplierDiscountRatioAmt);
  }else{
    insThis.voInfo.setValue('supplierDiscountRatioAmt',null);
  }
  valiExtraFees()*/
}


//销售服务费比例
const salesServiceChargeRatioOnchange = ()=>{
  return;
 /* if(props.reading){return;}
  let salesServiceChargeRatio = insThis.voInfo.getValue('salesServiceChargeRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&salesServiceChargeRatio){
    let salesServiceAmt = numeral(projAmt).multiply(salesServiceChargeRatio).value();
    insThis.voInfo.setValue('salesServiceAmt',salesServiceAmt);
  }else{
    insThis.voInfo.setValue('salesServiceAmt',null);
  }
  valiExtraFees()*/
}


//第三方咨询服务费比例
const thirdPartyConsultingServiceFeeRatioOnchange = ()=>{
  return;
 /* if(props.reading){return;}
  let thirdPartyConsultingServiceFeeRatio = insThis.voInfo.getValue('thirdPartyConsultingServiceFeeRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&thirdPartyConsultingServiceFeeRatio){
    let thirdPartyConsultingServiceFee = numeral(projAmt).multiply(thirdPartyConsultingServiceFeeRatio).value();
    insThis.voInfo.setValue('thirdPartyConsultingServiceFee',thirdPartyConsultingServiceFee);
  }else{
    insThis.voInfo.setValue('thirdPartyConsultingServiceFee',null);
  }
  valiExtraFees();*/
}

//承租人咨询服务费比例
const tenantConsultingServiceFeeRatioOnchange = ()=>{
  return;
  /*if(props.reading){return;}
  let tenantConsultingServiceFeeRatio = insThis.voInfo.getValue('tenantConsultingServiceFeeRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&tenantConsultingServiceFeeRatio){
    let tenantConsultingServiceFee = numeral(projAmt).multiply(tenantConsultingServiceFeeRatio).value();
    insThis.voInfo.setValue('tenantConsultingServiceFee',tenantConsultingServiceFee);
  }else{
    insThis.voInfo.setValue('tenantConsultingServiceFee',null);
  }*/
}

//第三方保证金比例
const thirdPartyMarginRatioOnchange = ()=>{
  return;
  /*if(props.reading){return;}
  let thirdPartyMarginRatio = insThis.voInfo.getValue('thirdPartyMarginRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&thirdPartyMarginRatio){
    let thirdPartyMarginAmount = numeral(projAmt).multiply(thirdPartyMarginRatio).value();
    insThis.voInfo.setValue('thirdPartyMarginAmount',thirdPartyMarginAmount);
    insThis.voInfo.setItemRequired('isThirdPartyMarginDeduction',true);
  }else{
    insThis.voInfo.setValue('thirdPartyMarginAmount',null);
  }*/
}

//投保比例
const insuranceRatioOnchange = ()=>{
  if(props.reading){return;}
  let insuranceRatio = insThis.voInfo.getValue('insuranceRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&insuranceRatio){
    let insuranceAmt = numeral(projAmt).multiply(insuranceRatio).value();
    insThis.voInfo.setValue('insuranceAmt',insuranceAmt);
  }else{
    insThis.voInfo.setValue('insuranceAmt',null);
  }
}

//承租人保证金比例
const lesseeDepositRatioOnchange = ()=>{
  return;
  /*if(props.reading){return;}
  let lesseeDepositRatio = insThis.voInfo.getValue('lesseeDepositRatio')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&lesseeDepositRatio){
    let lesseeDepositAmt = numeral(projAmt).multiply(lesseeDepositRatio).value();
    insThis.voInfo.setValue('lesseeDepositAmt',lesseeDepositAmt);
    insThis.voInfo.setItemRequired('isLesseeDepositDeduction',true);
  }else{
    insThis.voInfo.setValue('lesseeDepositAmt',null);
  }*/
}

//监听 会使总期数变化的事件
const watchTotalPeriod = () =>{
  if(props.reading){return;}
  
  //租金计期方式=等期时，总期数为自动计算，总期数=租赁期限/12*年还租次数，
  //  不能整除时系统进行提示：“目前填写租赁期限及年还租次数无法整除，非等期现金流，请选择不等期方式”
  //租金计期方式=不等期时，该字段为手工维护； 

  //租金计期方式
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod')
  //年还租次数
  let yearsRent = insThis.voInfo.getValue('yearsRent')
  //租赁期限
  let leaseTerm = insThis.voInfo.getValue('leaseTerm')
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    insThis.voInfo.setValueReadonly('totalPeriod',true);
    if(leaseTerm && yearsRent){//已填租赁期限
      let totalPeriod = numeral(leaseTerm).multiply(yearsRent).divide(12).value();
      if(!Number.isInteger(totalPeriod)){
        insThis.voInfo.setValue('totalPeriod',null);
        let msg = '总期数不为整数，请检查租赁期限与年还租次数，若非等期现金流，请选择不等期方式！';
        _this.$Modal.error({
          title: '总期数',
          content: msg
        });
      }else{
        insThis.voInfo.setValue('totalPeriod',totalPeriod);
      }

    }else{
      // insThis.voInfo.setValue('totalPeriod',null);
    }

  }

  if('equal_period.1'==rentalPeriodMethod){
    // insThis.voInfo.setValue('totalPeriod',null);
    //insThis.voInfo.setValueReadonly('totalPeriod',false);
  }

}

//租赁期限
const leaseTermOnchange = ()=>{
  watchTotalPeriod();
  let leaseTerm = insThis.voInfo.getValue('leaseTerm');
  insThis.putLeaseTerm(leaseTerm);
  //计算出租人保险金额
  lessorInsuranceCostsCal();
}

//年还租次数
const yearsRentOnchange = () => {
  if(props.reading){return;}
  insThis.voInfo.setValue('rentFreq',null);
  let rentalPeriodMethod = insThis.voInfo.getValue('rentalPeriodMethod')
  let yearsRent = insThis.voInfo.getValue('yearsRent')
  if('equal_period.0'==rentalPeriodMethod){
    if(insThis.voInfo.getValue('yearsRent')){
      insThis.voInfo.setValue('rentFreq',(yearsRent+''));
    }
  }else if('equal_period.1'==rentalPeriodMethod){
    insThis.voInfo.setValue('rentFreq','0');
  }
  watchTotalPeriod();
}

//租金计期方式
const rentalPeriodMethodOnchange = () => {
  let value = insThis.voInfo.getValue('rentalPeriodMethod')
  if('equal_period.0'==value){
    //insThis.voInfo.setValueReadonly('yearsRent',false);
    //insThis.voInfo.setItemRequired('yearsRent',true);
    //9月23日 租金偿还方式改为一直显示 必输
    // insThis.voInfo.setValueReadonly('rentRedemptionMethod',false);
    // insThis.voInfo.setItemRequired('rentRedemptionMethod',true);
    if(props.reading){return;}
    //等期
    if(!insThis.voInfo.getValue('yearsRent')){
      insThis.voInfo.setValue('yearsRent',12);
    }
    
  }else{
    insThis.voInfo.setValueReadonly('yearsRent',true);
    insThis.voInfo.setItemRequired('yearsRent',false);
    //9月23日 租金偿还方式改为一直显示 必输
    // insThis.voInfo.setValueReadonly('rentRedemptionMethod',true);
    // insThis.voInfo.setItemRequired('rentRedemptionMethod',false);
    if(props.reading){return;}
    nextTick(()=>{
      insThis.voInfo.setValue('yearsRent',null);
      insThis.voInfo.validateItem('yearsRent');
      //9月23日 租金偿还方式改为一直显示 必输
      // insThis.voInfo.setValue('rentRedemptionMethod',null);
      // insThis.voInfo.validateItem('rentRedemptionMethod')
    })
    
  }
  watchTotalPeriod();
  watchRentCalculationMethod();
  watchmodeOfInterest();
}

//首付比例
const downPaymentRatioOnchange = () => {
  return;
  /*if(props.reading){return;}
  let downPaymentRatio = insThis.voInfo.getValue('downPaymentRatio');
  let projAmt = insThis.voInfo.getValue('projAmt');
  if(projAmt&&projAmt >0 &&downPaymentRatio && downPaymentRatio>=0){
    let downPayment = numeral(downPaymentRatio).multiply(projAmt);
    insThis.voInfo.setValue('downPayment',downPayment.value());
  }else{
    insThis.voInfo.setValue('downPayment',null);
  }
*/
}

const beforeSubmit = () => {
  return new Promise((resolve,reject)=>{
    const value = insThis.voInfo.getValue('isLesseeDepositDeduction');
    const value1 = insThis.voInfo.getValue('lesseeDepositAmt');
    const value2 = insThis.voInfo.getValue('isThirdPartyMarginDeduction');
    const value3 = insThis.voInfo.getValue('thirdPartyMarginAmount');
    if (((value === '' || value === null) & value1 !== null & value1 !== 0) || ((value !== '' && value !== null) & (value1 === null || value1 === 0))){
        reject('【承租人保证金金额】与【承租人保证金是否抵扣】需同时有值或同时为空！【第三方保证金金额】与【第三方保证金是否抵扣】需同时有值或同时为空！')
    } else if (((value2 === '' || value2 === null) & value3 !== null & value3 !== 0) || ((value2 !== '' && value2 !== null) & (value3 === null || value3 === 0))){
        reject('【承租人保证金金额】与【承租人保证金是否抵扣】需同时有值或同时为空！【第三方保证金金额】与【第三方保证金是否抵扣】需同时有值或同时为空！')
    } else {
      Promise.all([insThis.voInfo.saveData(), insThis.savePaymentInfo()]).then(r=>{
        insThis.voInfo.refresh({},null,false);
        resolve()
      }).catch(e=>{
        reject(e)
      })
    }
  })
}

const saveCalculateInfo = (cb) => {
  return new Promise((resovle,reject)=>{
    Promise.all([insThis.voInfo.saveWithoutValidate()]).then(r=>{
      insThis.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const refresh = () => {
  insThis.voInfo.refresh();
}
const _renderCalculateInfo = () => {
  if(state.refresh){
    return null
  }
  return (
      <DetailInfo
          dataFormId="contractissue-CalculateInfo"
          dataReady={dataReady}
          formReady={formReady}
          contextPath="mid"
          params={{
            contractApplyId: props.originalContractApplyId? props.originalContractApplyId: props?.param?.contractApplyId,
            reading: state.readOnly,
          }}
          reading={state.readOnly}
          saveMessageEnable={false}
          compareL={props.compareL}
          compareR={props.compareR}
          compareId={props.compareId}
          showDiff={props.showDiff}
          columnNumber={props.compareId?1:0}
      />
  )
}

defineExpose({
  // 暴露方法供父组件调用
  saveCalculateInfo,
  beforeSubmit,
  refresh,
  isReady:()=>state.isReady
})
</script>
<style lang='less'>

</style>
