<template>
  <component :is='_renderCalculateInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,Tooltip,Icon} from "@amix/components"

import numeral from "numeral";
import { nextTick } from "vue";

const props = defineProps(["param","reading","refreshPaymentInfo",])
let _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.pushProjAmt  = props.param.pushProjAmt 
insThis.getCalculateInfo = props.param.getCalculateInfo
insThis.putLeaseTerm = props.param.putLeaseTerm
insThis.bizType = props.param.bizType

const state = reactive({
    readOnly:props.reading,
    refresh:false,
})

// // 设置不可选的日期
// const disabledDate = (current) => {
//   return current &&current<dayjs().endOf('day').subtract(1, 'day')
// }
onUnmounted(()=>{

})
const formReady = (voInfo) => {
  insThis.voInfo = voInfo
  // insThis.voInfo.setItemVisible('otherExpenditure',false)
  // insThis.voInfo.setItemTemplate('rentStartingDate',(text)=>{
  //   return <DatePicker disabledDate = {disabledDate}/>
  // })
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

  insThis.voInfo.addValidate('extraFeeZeroAndPos', (value, object) => {
    return new Promise((resolve, reject) => {

      if (value==null||parseFloat(value) >= 0) {
        //第三方咨询服务费、销售服务费、贴息费有且仅只能有一个大于0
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
        //贴息费比例
        let supplierDiscountRatio = insThis.voInfo.getValue('supplierDiscountRatio');
        if(supplierDiscountRatio==null){
          supplierDiscountRatio=0;
        }
        let sum = numeral(thirdPartyConsultingServiceFeeRatio).add(salesServiceChargeRatio).add(supplierDiscountRatio).value().toFixed(4)
        if(sum!=thirdPartyConsultingServiceFeeRatio.toFixed(4)
          &&sum!=salesServiceChargeRatio.toFixed(4)
          &&sum!=supplierDiscountRatio.toFixed(4)
        ){
          resolve({
            passed: false,
            message: '第三方咨询服务费、销售服务费、贴息费仅只能有一个大于0'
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

  // insThis.voInfo.addValidate('checkInputRate', (value, object) => {
  //   if (value==null) {return new Promise((resolve, reject) => {resolve({passed:true})})}
  //   return new Promise((resolve, reject) => {
  //     if (/^0(.[0-9]{1,4})?$|^1(.[0]{1,4})?$/.test(value)) {
  //       resolve({passed:true})
  //     }else{
  //       resolve({
  //         passed: false,
  //         message: '请输入0~100'
  //       })
  //     }
  //   })
  // });

  insThis.voInfo.addValidate('checkInputAmount', (value, object) => {
    if (value==null) {return new Promise((resolve, reject) => {resolve({passed:true})})}
    return new Promise((resolve, reject) => {
      let projAmt = insThis.voInfo.getValue('projAmt');
      if (projAmt>=value && projAmt >= 0) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '请输入正确金额'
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

  insThis.voInfo.setItemOnChange('downPayment',downPaymentOnchange);
  insThis.voInfo.setItemOnChange('lesseeDepositAmt',lesseeDepositOnchange);
  insThis.voInfo.setItemOnChange('thirdPartyMarginAmount',thirdPartyMarginOnchange);
  insThis.voInfo.setItemOnChange('tenantConsultingServiceFee',tenantConsultingServiceFeeOnchange);
  insThis.voInfo.setItemOnChange('thirdPartyConsultingServiceFee',thirdPartyConsultingServiceFeeOnchange);
  insThis.voInfo.setItemOnChange('salesServiceAmt',salesServiceChargeOnchange);
  insThis.voInfo.setItemOnChange('supplierDiscountRatioAmt',supplierDiscountOnchange);

  insThis.voInfo.setItemOnChange('projAmt',projAmtOnchange);
  // insThis.voInfo.setItemOnChange('downPaymentRatio',downPaymentRatioOnchange);
  insThis.voInfo.setItemOnChange('rentalPeriodMethod',()=>{rentalPeriodMethodOnchange();watchBreathRegulationMode();pusFundListInfo();});
  insThis.voInfo.setItemOnChange('yearsRent',yearsRentOnchange);
  insThis.voInfo.setItemOnChange('leaseTerm',leaseTermOnchange);
  // insThis.voInfo.setItemOnChange('lesseeDepositRatio',lesseeDepositRatioOnchange);
  // insThis.voInfo.setItemOnChange('thirdPartyMarginRatio',thirdPartyMarginRatioOnchange);
  // insThis.voInfo.setItemOnChange('tenantConsultingServiceFeeRatio',tenantConsultingServiceFeeRatioOnchange);
  // insThis.voInfo.setItemOnChange('thirdPartyConsultingServiceFeeRatio',thirdPartyConsultingServiceFeeRatioOnchange);
  // insThis.voInfo.setItemOnChange('salesServiceChargeRatio',salesServiceChargeRatioOnchange);
  // insThis.voInfo.setItemOnChange('supplierDiscountRatio',supplierDiscountRatioOnchange);
  insThis.voInfo.setItemOnChange('rentByTicket',rentByTicketOnchange);
  insThis.voInfo.setItemOnChange('rentRedemptionMethod',rentRedemptionMethodOnchange);
  insThis.voInfo.setItemOnChange('prePaymentBuckle',prePaymentBuckleOnchange);
  insThis.voInfo.setItemOnChange('afterPaymentBuckle',afterPaymentBuckleOnchange);
  insThis.voInfo.setItemOnChange('interestRateForms',()=>{interestRateFormsOnchange();watchBreathRegulationMode();pusFundListInfo();changeAnnualInterestRate();});
  insThis.voInfo.setItemOnChange('rentCalculationMethod',()=>{rentCalculationMethodOnChange();watchBreathRegulationMode();pusFundListInfo();});
  insThis.voInfo.setItemOnChange('insuranceCostCalculation',insuranceCostCalculationOnchange);
  insThis.voInfo.setItemOnChange('totalPeriod',()=>{pusFundListInfo();});
  insThis.voInfo.setItemOnChange('rentRedemptionMethod',()=>{pusFundListInfo();});
  insThis.voInfo.setItemOnChange('rentStartingDate',()=>{pusFundListInfo();});
  const styleObj={fontSize:'18px',color:'blue',verticalAlign:'middle',cursor:'default',marginLeft:'4px'};

  insThis.voInfo.setItemLabelSuffix('lessorInsuranceCosts', <Tooltip title={'直租、形式回租、新品回租投保险种为“财产一切险”及“机器损坏险”；回租项目投保险种为“财产一切险”'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  insThis.voInfo.setItemLabelSuffix('thirdPartyConsultingServiceFeeRatio', <Tooltip title={'6%税率普票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  insThis.voInfo.setItemLabelSuffix('thirdPartyConsultingServiceFee', <Tooltip title={'6%税率普票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  insThis.voInfo.setItemLabelSuffix('supplierDiscountRatio', <Tooltip title={'直租开具-13%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  insThis.voInfo.setItemLabelSuffix('supplierDiscountRatioAmt', <Tooltip title={'直租开具-13%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  insThis.voInfo.setItemLabelSuffix('salesServiceChargeRatio', <Tooltip title={'6%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  insThis.voInfo.setItemLabelSuffix('salesServiceAmt', <Tooltip title={'6%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  let id = insThis.voInfo.getValue("id");
  if(!id){
    insThis.voInfo.setValue('relationType', insThis.relationType)
    insThis.voInfo.setValue('relationId', insThis.relationId)
  }
  let leaseTerm = insThis.voInfo.getValue('leaseTerm');
  insThis.putLeaseTerm(leaseTerm);

  rentalPeriodMethodOnchange();
  yearsRentOnchange();
  rentByTicketOnchange();
  rentRedemptionMethodOnchange();
  interestRateFormsOnchange();
  watchmodeOfInterest();
  watchRentCalculationMethod();
  rentCalculationMethodOnChange();
  props.param.pushProjAmt(insThis.relationType + insThis.relationId,insThis.voInfo.getValue('projAmt'));
  insuranceCostCalculationOnchange();
  initOneTimeInv();
  props.refreshPaymentInfo &&  props.refreshPaymentInfo(insThis.voInfo.getValue('projAmt'),insThis.voInfo.getValue('prePaymentBuckle'));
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
  let rentStartingDate = insThis.voInfo.getValue('rentStartingDate');
  let rentRedemptionMethod = insThis.voInfo.getValue('rentRedemptionMethod');
  props.param.totalPeriodChange(totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod);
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
const oneTimeInvOnchange = (value)=>{
  insThis.bizType = value
  //1.创新业务中心+直租，默认是，非只读
  //2.创新业务中心+非直租，默认否只读
  //3.非创新+直租，默认否，非只读
  //4.非创新+非直租，默认否只读
  let isDirect = value&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(value)
  _this.$rest.get(`/pre/projCredit/checkOrg/${insThis.relationType}/${insThis.relationId}`).then((r) => {
    let isPuhui = r;
    if (isPuhui) {
      if(isDirect){
        insThis.voInfo.setValue('oneTimeInvoice','Y');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        insThis.voInfo.setValue('oneTimeInvoice','N');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    } else {
      if(isDirect){
        insThis.voInfo.setValue('oneTimeInvoice','N');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        insThis.voInfo.setValue('oneTimeInvoice','N');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    }
  })
}

//直租本金期初一次性开票
const initOneTimeInv = ()=>{
  if (props.reading) return
  //1.创新业务中心+直租，默认是，非只读
  //2.创新业务中心+非直租，默认否只读
  //3.非创新+直租，默认否，非只读
  //4.非创新+非直租，默认否只读
  let isDirect = (insThis.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(insThis.bizType)
  _this.$rest.get(`/pre/projCredit/checkOrg/${insThis.relationType}/${insThis.relationId}`).then((r) => {
    let isPuhui = r;
    if (isPuhui) {
      if(isDirect){
        if(!insThis.voInfo.getValue('oneTimeInvoice')) insThis.voInfo.setValue('oneTimeInvoice','Y');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        insThis.voInfo.setValue('oneTimeInvoice','N');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    } else {
      if(isDirect){
        if(!insThis.voInfo.getValue('oneTimeInvoice')) insThis.voInfo.setValue('oneTimeInvoice','N');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        insThis.voInfo.setValue('oneTimeInvoice','N');
        insThis.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    }
  })

}

//保险费用计算方式
const insuranceCostCalculationOnchange = ()=>{
  //保险费用计算方式=我司自行购买/我司代办时，展示出租人保险费用
  //保险费用计算方式=我司自行购买/我司代办时，展示该字段，否则不展示该字段（且字段值为0）；
  // 字段值为系统自动测算，计算公式：

  let insuranceCostCalculation = insThis.voInfo.getValue('insuranceCostCalculation');

  if(['1','2','3'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValue('insuranceRatio',1);
  }else if(['5'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValue('insuranceRatio',0);
  }
  insuranceRatioOnchange();

  if(['1','2','3'].contains(insuranceCostCalculation)){
    // insThis.voInfo.setValueReadonly('lessorInsuranceCosts',false);
    if(props.reading){return;}
    lessorInsuranceCostsCal()
  }else if(['5'].contains(insuranceCostCalculation)){
    insThis.voInfo.setValueReadonly('lessorInsuranceCosts',true);
    if(props.reading){return;}
    insThis.voInfo.setValue('lessorInsuranceCosts',0);
  }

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

  if (macYearRate === null && assYearRate === null){
    insThis.voInfo.setValue('lessorInsuranceCosts',null);
  }else {
    let maCost = parseFloat(numeral(insuranceAmt).multiply(macYearRate).multiply(leaseTerm).divide(12).value().toFixed(2));
    let asCost = parseFloat(numeral(insuranceAmt).multiply(assYearRate).multiply(leaseTerm).divide(12).value().toFixed(2));
    let totalCost = parseFloat(numeral(maCost).add(asCost).value().toFixed(2));
    insThis.voInfo.setValue('lessorInsuranceCosts',totalCost);
  }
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
      if (!insThis.voInfo.getValue('modeOfInterest')) insThis.voInfo.setValue('modeOfInterest','interest_calc_unit.0');
      insThis.voInfo.setValueReadonly('modeOfInterest',false);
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
      insThis.voInfo.setValueReadonly('rentPerPeriod',false);
      insThis.voInfo.setItemRequired('rentPerPeriod',true);
  }else{
    insThis.voInfo.setValueReadonly('rentPerPeriod',true);
    insThis.voInfo.setItemRequired('rentPerPeriod',false);
    if(props.reading){return;}
    nextTick(()=>{
      insThis.voInfo.setValue('rentPerPeriod',null);
      insThis.voInfo.validateItem('rentPerPeriod', false)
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
      insThis.voInfo.setValueReadonly('rentCalculationMethod',false);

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
      insThis.voInfo.setValueReadonly('rentCalculationMethod',false);
    }
    
  }
  

}


//利率表现形式
const interestRateFormsOnchange = ()=>{
  
  let interestRateForms = insThis.voInfo.getValue('interestRateForms');
  if('rate_form.1'== interestRateForms){//明示
    insThis.voInfo.setItemRequired('annualInterestRate', true);
    if(props.reading){return;}
    insThis.voInfo.setValueReadonly('annualInterestRate',false);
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
      // insThis.voInfo.setValue('annualInterestRate',null);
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
    //贴息费
    let supplierDiscountRatioAmt = insThis.voInfo.getValue('supplierDiscountRatioAmt');
    if(!supplierDiscountRatioAmt){
      nextTick(()=>{
        insThis.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入贴息费款项金额！');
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
    insThis.voInfo.setValueReadonly('prePaymentBuckle',true);
  }else{
    let prePaymentBuckle = insThis.voInfo.getValue('prePaymentBuckle');
    if('8'== prePaymentBuckle){
      insThis.voInfo.setValue('prePaymentBuckle',null);
    }
    
    insThis.voInfo.setValueReadonly('prePaymentBuckle',false);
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
  props.param.pushProjAmt(insThis.relationType + insThis.relationId,value);
  props.param.getCalculateInfo(value,insThis.voInfo.getValue('prePaymentBuckle'))
  //首付比例
  downPaymentRatioOnchange();
  //投保比例
  insuranceRatioOnchange();
  //承租人保证金比例
  lesseeDepositRatioOnchange();
  //第三方保证金比例
  thirdPartyMarginRatioOnchange();
  //承租人咨询服务费比例
  tenantConsultingServiceFeeRatioOnchange();
  //第三方咨询服务费比例
  thirdPartyConsultingServiceFeeRatioOnchange();
  //销售服务费比例
  salesServiceChargeRatioOnchange();
  //贴息费比例
  supplierDiscountRatioOnchange();
  //计算出租人保险金额
  lessorInsuranceCostsCal();

  //首付
  downPaymentOnchange();
  //承租人保证金
  lesseeDepositOnchange();
  //第三方保证金
  thirdPartyMarginOnchange();
  //承租人咨询服务费
  tenantConsultingServiceFeeOnchange();
  //第三方咨询服务费
  thirdPartyConsultingServiceFeeOnchange();
  //销售服务费
  salesServiceChargeOnchange();
  //贴息费
  supplierDiscountOnchange();

}

//首付
const downPaymentOnchange = ()=>{
  if(props.reading){return;}
  let downPayment = insThis.voInfo.getValue('downPayment');
  let projAmt = insThis.voInfo.getValue('projAmt');
  if(projAmt&&projAmt >0 &&downPayment && downPayment>=0){
    let downPaymentRatio = numeral(downPayment).divide(projAmt);
    insThis.voInfo.setValue('downPaymentRatio',downPaymentRatio.value());
  }else{
    insThis.voInfo.setValue('downPaymentRatio',null);
  }
}
//承租人保证金
const lesseeDepositOnchange = ()=>{
  if(props.reading){return;}
  let lesseeDepositAmt = insThis.voInfo.getValue('lesseeDepositAmt')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&lesseeDepositAmt){
    let lesseeDepositRatio = numeral(lesseeDepositAmt).divide(projAmt).value();
    insThis.voInfo.setValue('lesseeDepositRatio',lesseeDepositRatio);
    insThis.voInfo.setItemRequired('isLesseeDepositDeduction',true);
  }else{
    insThis.voInfo.setValue('lesseeDepositRatio',null);
    insThis.voInfo.setItemRequired('isLesseeDepositDeduction',false);
    nextTick(()=>{
      insThis.voInfo.setValue('isLesseeDepositDeduction','');
    })
  }
}
//第三方保证金
const thirdPartyMarginOnchange = ()=>{
  if(props.reading){return;}
  let thirdPartyMarginAmount = insThis.voInfo.getValue('thirdPartyMarginAmount')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&thirdPartyMarginAmount){
    let thirdPartyMarginRatio = numeral(thirdPartyMarginAmount).divide(projAmt).value();
    insThis.voInfo.setValue('thirdPartyMarginRatio',thirdPartyMarginRatio);
    insThis.voInfo.setItemRequired('isThirdPartyMarginDeduction',true);
  }else{
    insThis.voInfo.setValue('thirdPartyMarginRatio',null);
    insThis.voInfo.setItemRequired('isThirdPartyMarginDeduction',false);
    nextTick(()=>{
      insThis.voInfo.setValue('isThirdPartyMarginDeduction','');
    })
  }
}
//承租人咨询服务费
const tenantConsultingServiceFeeOnchange = ()=>{
  if(props.reading){return;}
  let tenantConsultingServiceFee = insThis.voInfo.getValue('tenantConsultingServiceFee')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&tenantConsultingServiceFee){
    let tenantConsultingServiceFeeRatio = numeral(tenantConsultingServiceFee).divide(projAmt).value();
    insThis.voInfo.setValue('tenantConsultingServiceFeeRatio',tenantConsultingServiceFeeRatio);
  }else{
    insThis.voInfo.setValue('tenantConsultingServiceFeeRatio',null);
  }
}
//第三方咨询服务费
const thirdPartyConsultingServiceFeeOnchange = ()=>{
  if(props.reading){return;}
  let thirdPartyConsultingServiceFee = insThis.voInfo.getValue('thirdPartyConsultingServiceFee')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&thirdPartyConsultingServiceFee){
    let thirdPartyConsultingServiceFeeRatio = numeral(thirdPartyConsultingServiceFee).divide(projAmt).value();
    insThis.voInfo.setValue('thirdPartyConsultingServiceFeeRatio',thirdPartyConsultingServiceFeeRatio);
  }else{
    insThis.voInfo.setValue('thirdPartyConsultingServiceFeeRatio',null);
  }
  valiExtraFees();
}
//销售服务费
const salesServiceChargeOnchange = ()=>{
  if(props.reading){return;}
  let salesServiceAmt = insThis.voInfo.getValue('salesServiceAmt')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&salesServiceAmt){
    let salesServiceChargeRatio = numeral(salesServiceAmt).divide(projAmt).value();
    insThis.voInfo.setValue('salesServiceChargeRatio',salesServiceChargeRatio);
  }else{
    insThis.voInfo.setValue('salesServiceChargeRatio',null);
  }
  valiExtraFees();
}
//贴息费
const supplierDiscountOnchange = ()=>{
  if(props.reading){return;}
  let supplierDiscountRatioAmt = insThis.voInfo.getValue('supplierDiscountRatioAmt')
  let projAmt = insThis.voInfo.getValue('projAmt')
  if(projAmt&&supplierDiscountRatioAmt){
    let supplierDiscountRatio = numeral(supplierDiscountRatioAmt).divide(projAmt).value();
    insThis.voInfo.setValue('supplierDiscountRatio',supplierDiscountRatio);
  }else{
    insThis.voInfo.setValue('supplierDiscountRatio',null);
  }
  valiExtraFees();
}

//贴息费比例
const supplierDiscountRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let supplierDiscountRatio = insThis.voInfo.getValue('supplierDiscountRatio')
  // let projAmt = insThis.voInfo.getValue('projAmt')
  // if(projAmt&&supplierDiscountRatio){
  //   let supplierDiscountRatioAmt = numeral(projAmt).multiply(supplierDiscountRatio).value();
  //   insThis.voInfo.setValue('supplierDiscountRatioAmt',supplierDiscountRatioAmt);
  // }else{
  //   insThis.voInfo.setValue('supplierDiscountRatioAmt',null);
  // }
  // valiExtraFees()
}


//销售服务费比例
const salesServiceChargeRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let salesServiceChargeRatio = insThis.voInfo.getValue('salesServiceChargeRatio')
  // let projAmt = insThis.voInfo.getValue('projAmt')
  // if(projAmt&&salesServiceChargeRatio){
  //   let salesServiceAmt = numeral(projAmt).multiply(salesServiceChargeRatio).value();
  //   insThis.voInfo.setValue('salesServiceAmt',salesServiceAmt);
  // }else{
  //   insThis.voInfo.setValue('salesServiceAmt',null);
  // }
  // valiExtraFees()
}


//第三方咨询服务费比例
const thirdPartyConsultingServiceFeeRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let thirdPartyConsultingServiceFeeRatio = insThis.voInfo.getValue('thirdPartyConsultingServiceFeeRatio')
  // let projAmt = insThis.voInfo.getValue('projAmt')
  // if(projAmt&&thirdPartyConsultingServiceFeeRatio){
  //   let thirdPartyConsultingServiceFee = numeral(projAmt).multiply(thirdPartyConsultingServiceFeeRatio).value();
  //   insThis.voInfo.setValue('thirdPartyConsultingServiceFee',thirdPartyConsultingServiceFee);
  // }else{
  //   insThis.voInfo.setValue('thirdPartyConsultingServiceFee',null);
  // }
  // valiExtraFees();
}

//承租人咨询服务费比例
const tenantConsultingServiceFeeRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let tenantConsultingServiceFeeRatio = insThis.voInfo.getValue('tenantConsultingServiceFeeRatio')
  // let projAmt = insThis.voInfo.getValue('projAmt')
  // if(projAmt&&tenantConsultingServiceFeeRatio){
  //   let tenantConsultingServiceFee = numeral(projAmt).multiply(tenantConsultingServiceFeeRatio).value();
  //   insThis.voInfo.setValue('tenantConsultingServiceFee',tenantConsultingServiceFee);
  // }else{
  //   insThis.voInfo.setValue('tenantConsultingServiceFee',null);
  // }
}

//第三方保证金比例
const thirdPartyMarginRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let thirdPartyMarginRatio = insThis.voInfo.getValue('thirdPartyMarginRatio')
  // let projAmt = insThis.voInfo.getValue('projAmt')
  // if(projAmt&&thirdPartyMarginRatio){
  //   let thirdPartyMarginAmount = numeral(projAmt).multiply(thirdPartyMarginRatio).value();
  //   insThis.voInfo.setValue('thirdPartyMarginAmount',thirdPartyMarginAmount);
  //   insThis.voInfo.setItemRequired('isThirdPartyMarginDeduction',true);
  // }else{
  //   insThis.voInfo.setValue('thirdPartyMarginAmount',null);
  //   insThis.voInfo.setItemRequired('isThirdPartyMarginDeduction',false);
  //   nextTick(()=>{
  //     insThis.voInfo.setValue('isThirdPartyMarginDeduction','');
  //   })
  // }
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
  // if(props.reading){return;}
  // let lesseeDepositRatio = insThis.voInfo.getValue('lesseeDepositRatio')
  // let projAmt = insThis.voInfo.getValue('projAmt')
  // if(projAmt&&lesseeDepositRatio){
  //   let lesseeDepositAmt = numeral(projAmt).multiply(lesseeDepositRatio).value();
  //   insThis.voInfo.setValue('lesseeDepositAmt',lesseeDepositAmt);
  //   insThis.voInfo.setItemRequired('isLesseeDepositDeduction',true);
  // }else{
  //   insThis.voInfo.setValue('lesseeDepositAmt',null);
  //   insThis.voInfo.setItemRequired('isLesseeDepositDeduction',false);
  //   nextTick(()=>{
  //     insThis.voInfo.setValue('isLesseeDepositDeduction','');
  //   })
  // }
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
    insThis.voInfo.setValueReadonly('totalPeriod',false);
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
    insThis.voInfo.setValueReadonly('yearsRent',false);
    insThis.voInfo.setItemRequired('yearsRent',true);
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
    // nextTick(()=>{
      insThis.voInfo.setValue('yearsRent',null);
      insThis.voInfo.validateItem('yearsRent');
      //9月23日 租金偿还方式改为一直显示 必输
      // insThis.voInfo.setValue('rentRedemptionMethod',null);
      // insThis.voInfo.validateItem('rentRedemptionMethod')
    // })
    
  }
  watchTotalPeriod();
  watchRentCalculationMethod();
  watchmodeOfInterest();
}

//首付比例
const downPaymentRatioOnchange = () => {
  // if(props.reading){return;}
  // let downPaymentRatio = insThis.voInfo.getValue('downPaymentRatio');
  // let projAmt = insThis.voInfo.getValue('projAmt');
  // if(projAmt&&projAmt >0 &&downPaymentRatio && downPaymentRatio>=0){
  //   let downPayment = numeral(downPaymentRatio).multiply(projAmt);
  //   insThis.voInfo.setValue('downPayment',downPayment.value());
  // }else{
  //   insThis.voInfo.setValue('downPayment',null);
  // }
}

const changeInfo= (properties, values, allValues)=>{
  Object.keys(values).forEach(key=>{
    if(['thirdPartyConsultingServiceFeeRatio','salesServiceChargeRatio','supplierDiscountRatio'].includes(key)){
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
  })
}

const beforeSubmit = () => {
  return new Promise((resovle,reject)=>{
    const value = insThis.voInfo.getValue('isLesseeDepositDeduction');
    const value1 = insThis.voInfo.getValue('lesseeDepositAmt');
    const value2 = insThis.voInfo.getValue('isThirdPartyMarginDeduction');
    const value3 = insThis.voInfo.getValue('thirdPartyMarginAmount');
    const salesServiceAmt = insThis.voInfo.getValue('salesServiceAmt');
    const supplierDiscountRatioAmt = insThis.voInfo.getValue('supplierDiscountRatioAmt');

    const commissionAmt = insThis.voInfo.getValue('commissionAmt');
    const tenantConsultingServiceFee = insThis.voInfo.getValue('tenantConsultingServiceFee');
    const otherIncome = insThis.voInfo.getValue('otherIncome');

    //若当前的业务类型为【回租-不动产】、【回租-有形动产】，则系统强控【手续费】/【承租人咨询服务费】/【其他收入】=0，若任一不为0则报错提示“【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！”
    let back = (insThis.bizType)&&['BACK_LEASE_MOV','BACK_LEASE_IMMOV'].includes(insThis.bizType)
    // if (back && commissionAmt !== '' && commissionAmt !== null && commissionAmt !== 0){
    //   reject('【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！')
    // }
    if (back && tenantConsultingServiceFee !== '' && tenantConsultingServiceFee !== null && tenantConsultingServiceFee !== 0){
      reject('【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！')
    }
    if (back && otherIncome !== '' && otherIncome !== null && otherIncome !== 0){
      reject('【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！')
    }

    let isDirect = (insThis.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(insThis.bizType)
    if (isDirect && salesServiceAmt !== '' && salesServiceAmt !== null && salesServiceAmt !== 0){
      reject('直租不可存在【销售服务费金额】！')
    }

    if (!isDirect && supplierDiscountRatioAmt !== '' && supplierDiscountRatioAmt !== null && supplierDiscountRatioAmt !== 0){
      reject('非直租不可存在【贴息费】！')
    }

    if (((value === '' || value === null) & value1 !== null & value1 !== 0) || ((value !== '' && value !== null) & (value1 === null || value1 === 0))){
      reject('【承租人保证金金额】与【承租人保证金是否抵扣】需同时有值或同时为空！【第三方保证金金额】与【第三方保证金是否抵扣】需同时有值或同时为空！')
    } else if (((value2 === '' || value2 === null) & value3 !== null & value3 !== 0) || ((value2 !== '' && value2 !== null) & (value3 === null || value3 === 0))){
      reject('【承租人保证金金额】与【承租人保证金是否抵扣】需同时有值或同时为空！【第三方保证金金额】与【第三方保证金是否抵扣】需同时有值或同时为空！')
    } else {
      Promise.all([insThis.voInfo.saveData()]).then(r=>{
        insThis.voInfo.refresh({},null,false);
        resovle()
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
  // 解决导入明示利率转导入隐含利率，每期租金下报红色提示
  insThis.voInfo.setItemRequired('rentPerPeriod',false);
  nextTick(()=>{
    insThis.voInfo.refresh();
  })
}
const setRefresh =(flag) =>{
  state.refresh = flag

}
const refreshInsuranceRate = (bizDirectionSmall,bizType) =>{
  _this.$rest.get(`/insurance/getParamDTO?bizDirectionSmall=${bizDirectionSmall}&bizType=${bizType}`,undefined,undefined,'pre').then(r=>{
    if(r.code==='00000000')
    insThis.voInfo.setValue('assYearRate',r.data.assYearRate)
    insThis.voInfo.setValue('macYearRate',r.data.macYearRate)
    lessorInsuranceCostsCal()

  })
}
const _renderCalculateInfo = () => {
  if(state.refresh){
    return null
  }
  return (
      <DetailInfo
          dataFormId="credit-CalculateInfo"
          dataReady={dataReady}
          formReady={formReady}
          saveMessageEnable={false}
          onValuesChange={changeInfo}
          params={{
            projManageId:props.param.projManageId,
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
  ...toRefs(state),
  saveCalculateInfo,
  beforeSubmit,
  refresh,
  setRefresh,
  oneTimeInvOnchange,
  refreshInsuranceRate
})
</script>
<style lang='less'>

</style>
