<template>
  <component :is='_renderCalculateInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo,Tooltip,Icon} from "@amix/components"

import numeral from "numeral";
import { nextTick } from "vue";

const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy
_this.projManageId  = props.param.projManageId 
_this.relationType  = props.param.relationType 
_this.relationId  = props.param.relationId 
_this.pushProjAmt  = props.param.pushProjAmt 
_this.getCalculateInfo = props.param.getCalculateInfo
_this.putLeaseTerm = props.param.putLeaseTerm
_this.bizType = props.param.bizType
_this.bizDirectionBig = props.param.bizDirectionBig


const state = reactive({
    readOnly:props.reading,
    refresh:false,
})


const formReady = (voInfo) => {
  _this.voInfo = voInfo
  
  _this.voInfo.addValidate('amtPositive', (value, object) => {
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
  _this.voInfo.addValidate('totalPeriod', (value, object) => {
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

  _this.voInfo.addValidate('amtZeroAndPos', (value, object) => {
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

  _this.voInfo.addValidate('extraFeeZeroAndPos', (value, object) => {
    return new Promise((resolve, reject) => {

      if (value==null||parseFloat(value) >= 0) {
        //第三方咨询服务费、销售服务费、贴息费有且仅只能有一个大于0
        //第三方咨询服务费比例
        let thirdPartyConsultingServiceFeeRatio = _this.voInfo.getValue('thirdPartyConsultingServiceFeeRatio');
        if(thirdPartyConsultingServiceFeeRatio==null){
          thirdPartyConsultingServiceFeeRatio=0;
        }
        //销售服务费比例
        let salesServiceChargeRatio = _this.voInfo.getValue('salesServiceChargeRatio');
        if(salesServiceChargeRatio==null){
          salesServiceChargeRatio=0;
        }
        //贴息费比例
        let supplierDiscountRatio = _this.voInfo.getValue('supplierDiscountRatio');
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


  _this.voInfo.addValidate('beforeToday', (value, object) => {
    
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

  // _this.voInfo.addValidate('checkInputRate', (value, object) => {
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


  _this.voInfo.addValidate('checkInputAmount', (value, object) => {
    if (value==null) {return new Promise((resolve, reject) => {resolve({passed:true})})}
    return new Promise((resolve, reject) => {
      let projAmt = _this.voInfo.getValue('projAmt');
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

  // _this.voInfo.addValidate('afterToday', (value, object) => {
  //
  //   return new Promise((resolve, reject) => {
  //     let today = new Date();
  //     today.setHours(0,0,0,0);
  //     if (value==null||(Date.parse(value) )>=today.getTime()) {
  //       resolve({passed:true})
  //     }else{
  //       resolve({
  //         passed: false,
  //         message: '必须大于等于当前日期'
  //       })
  //
  //     }
  //   })
  // });


  _this.voInfo.setItemOnChange('downPayment',downPaymentOnchange);
  _this.voInfo.setItemOnChange('lesseeDepositAmt',lesseeDepositOnchange);
  _this.voInfo.setItemOnChange('thirdPartyMarginAmount',thirdPartyMarginOnchange);
  _this.voInfo.setItemOnChange('tenantConsultingServiceFee',tenantConsultingServiceFeeOnchange);
  _this.voInfo.setItemOnChange('thirdPartyConsultingServiceFee',thirdPartyConsultingServiceFeeOnchange);
  _this.voInfo.setItemOnChange('salesServiceAmt',salesServiceChargeOnchange);
  _this.voInfo.setItemOnChange('supplierDiscountRatioAmt',supplierDiscountOnchange);


  _this.voInfo.setItemOnChange('projAmt',projAmtOnchange);
  // _this.voInfo.setItemOnChange('downPaymentRatio',downPaymentRatioOnchange);
  _this.voInfo.setItemOnChange('rentalPeriodMethod',()=>{rentalPeriodMethodOnchange();watchBreathRegulationMode();pusFundListInfo();});
  _this.voInfo.setItemOnChange('yearsRent',yearsRentOnchange);
  _this.voInfo.setItemOnChange('leaseTerm',leaseTermOnchange);
  // _this.voInfo.setItemOnChange('lesseeDepositRatio',lesseeDepositRatioOnchange);
  // _this.voInfo.setItemOnChange('thirdPartyMarginRatio',thirdPartyMarginRatioOnchange);
  // _this.voInfo.setItemOnChange('tenantConsultingServiceFeeRatio',tenantConsultingServiceFeeRatioOnchange);
  // _this.voInfo.setItemOnChange('thirdPartyConsultingServiceFeeRatio',thirdPartyConsultingServiceFeeRatioOnchange);
  // _this.voInfo.setItemOnChange('salesServiceChargeRatio',salesServiceChargeRatioOnchange);
  // _this.voInfo.setItemOnChange('supplierDiscountRatio',supplierDiscountRatioOnchange);
  _this.voInfo.setItemOnChange('rentByTicket',rentByTicketOnchange);
  _this.voInfo.setItemOnChange('rentRedemptionMethod',rentRedemptionMethodOnchange);
  _this.voInfo.setItemOnChange('prePaymentBuckle',prePaymentBuckleOnchange);
  _this.voInfo.setItemOnChange('afterPaymentBuckle',afterPaymentBuckleOnchange);
  _this.voInfo.setItemOnChange('interestRateForms',()=>{interestRateFormsOnchange();watchBreathRegulationMode();pusFundListInfo();changeAnnualInterestRate();});
  _this.voInfo.setItemOnChange('rentCalculationMethod',()=>{rentCalculationMethodOnChange();watchBreathRegulationMode();pusFundListInfo();});
  _this.voInfo.setItemOnChange('insuranceCostCalculation',insuranceCostCalculationOnchange);
  _this.voInfo.setItemOnChange('totalPeriod',()=>{pusFundListInfo();});
  _this.voInfo.setItemOnChange('rentRedemptionMethod',()=>{pusFundListInfo();});
  _this.voInfo.setItemOnChange('rentStartingDate',()=>{pusFundListInfo();});
  const styleObj={fontSize:'18px',color:'blue',verticalAlign:'middle',cursor:'default',marginLeft:'4px'};

  _this.voInfo.setItemLabelSuffix('lessorInsuranceCosts', <Tooltip title={'直租、形式回租、新品回租投保险种为“财产一切险”及“机器损坏险”；回租项目投保险种为“财产一切险”'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('thirdPartyConsultingServiceFeeRatio', <Tooltip title={'6%税率普票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('thirdPartyConsultingServiceFee', <Tooltip title={'6%税率普票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('supplierDiscountRatio', <Tooltip title={'直租开具-13%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('supplierDiscountRatioAmt', <Tooltip title={'直租开具-13%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
    _this.voInfo.setItemLabelSuffix('salesServiceChargeRatio', <Tooltip title={'6%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
  _this.voInfo.setItemLabelSuffix('salesServiceAmt', <Tooltip title={'6%税率专票'} placement={'top'}>
    <Icon type='gy-question' style={{ ...styleObj, color: '#C5C5C5' }} />
  </Tooltip>)
}
const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  let id = _this.voInfo.getValue("id");
  if(!id){
    _this.voInfo.setValue('relationType', _this.relationType)
    _this.voInfo.setValue('relationId', _this.relationId)
  }
  let leaseTerm = _this.voInfo.getValue('leaseTerm');
  _this.putLeaseTerm(leaseTerm);

  rentalPeriodMethodOnchange();
  yearsRentOnchange();
  rentByTicketOnchange();
  rentRedemptionMethodOnchange();
  interestRateFormsOnchange();
  watchmodeOfInterest();
  watchRentCalculationMethod();
  rentCalculationMethodOnChange();
  props.param.pushProjAmt&&props.param.pushProjAmt(_this.relationType + _this.relationId,_this.voInfo.getValue('projAmt'));
  insuranceCostCalculationOnchange();
  initOneTimeInv();
  props.param.getCalculateInfo(_this.voInfo.getValue('projAmt'),_this.voInfo.getValue('prePaymentBuckle'),true)
}

const valiExtraFees = ()=>{
  nextTick(()=>{
            _this.voInfo.validateItem('thirdPartyConsultingServiceFeeRatio')
            _this.voInfo.validateItem('salesServiceChargeRatio')
            _this.voInfo.validateItem('supplierDiscountRatio')
          })
}

const pusFundListInfo =()=>{
  let totalPeriod = _this.voInfo.getValue('totalPeriod');
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  let rentCalculationMethod = _this.voInfo.getValue('rentCalculationMethod');
  let rentStartingDate = _this.voInfo.getValue('rentStartingDate');
  let rentRedemptionMethod = _this.voInfo.getValue('rentRedemptionMethod');
  props.param.totalPeriodChange(totalPeriod,rentalPeriodMethod,interestRateForms,rentCalculationMethod,rentStartingDate,rentRedemptionMethod);
}

//调息方式
const watchBreathRegulationMode = ()=>{
  if(props.reading){return;}
  //租金计期方式 
  // equal_period.0 等期  
  // equal_period.1 不等期
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式 
  // rate_form.1 明示
  // rate_form.2 隐含
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  //租金计算方式
  // rent_calc_type.1 等额本金
  // rent_calc_type.2 等额租金
  // rent_calc_type.3 自定义租金
  // rent_calc_type.4 自定义本金
  let rentCalculationMethod = _this.voInfo.getValue('rentCalculationMethod');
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
    _this.voInfo.setValue('breathRegulationMode','rate_adjust_type.1');
  }
// （２）租金计期方式为等期，租金计算方式为等额本金，且利率表现形式为明示利率，则调息方式码值及默认【明示利率等额本金】；
  if('equal_period.0'==rentalPeriodMethod //等期
    &&'rent_calc_type.1'==rentCalculationMethod //等额本金
    && 'rate_form.1'== interestRateForms //明示利率
  ){
    //明示利率等额本金
    _this.voInfo.setValue('breathRegulationMode','rate_adjust_type.2');
  }
// （３）租金计期方式为不等期，租金计算方式为自定义本金，且利率表现形式为明示利率，则调息方式码值及默认【固定本金按日调息】；
  if('equal_period.1'==rentalPeriodMethod //不等期
    &&'rent_calc_type.4'==rentCalculationMethod //自定义本金
    &&'rate_form.1'== interestRateForms //明示利率
  ){
    //固定本金按日调息
    _this.voInfo.setValue('breathRegulationMode','rate_adjust_type.5');
  }
// （４）租金计期方式为等期，租金计算方式为等额租金，利率表现形式为隐含利率，则调息方式码值及默认【按金额调息】；
  if('equal_period.0'==rentalPeriodMethod //等期
      && 'rent_calc_type.2'==rentCalculationMethod //等额租金
      && 'rate_form.2'==interestRateForms //隐含利率
  ){
    //按金额调息
    _this.voInfo.setValue('breathRegulationMode','rate_adjust_type.3');
  }
// 利率表现形式=隐含利率，且租金计算方式=自定义租金时，码值及默认【按比例调息】；
  if('rate_form.2'==interestRateForms //隐含利率
    &&'rent_calc_type.3'==rentCalculationMethod
  ){
    //按比例调息
    _this.voInfo.setValue('breathRegulationMode','rate_adjust_type.4');
  }
}

const oneTimeInvOnchange = (bizType)=>{
  _this.bizType = bizType
  let isDirect = (bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(bizType)
  _this.$rest.get(`/pre/projCredit/checkCopyOrg/${_this.relationType}/${_this.relationId}`).then((r) => {
    let isPuhui = r;
    if (isPuhui) {
      if(isDirect){
        _this.voInfo.setValue('oneTimeInvoice','Y');
        _this.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        _this.voInfo.setValue('oneTimeInvoice','N');
        _this.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    } else {
      if(isDirect){
        _this.voInfo.setValue('oneTimeInvoice','N');
        _this.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        _this.voInfo.setValue('oneTimeInvoice','N');
        _this.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    }
  })
}

//直租本金期初一次性开票
const initOneTimeInv = ()=>{
  if (props.reading) return
  let isDirect = (_this.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(_this.bizType)
  _this.$rest.get(`/pre/projCredit/checkCopyOrg/${_this.relationType}/${_this.relationId}`).then((r) => {
    let isPuhui = r;
    if (isPuhui) {
      if(isDirect){
        if(!_this.voInfo.getValue('oneTimeInvoice')) _this.voInfo.setValue('oneTimeInvoice','Y');
        _this.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        _this.voInfo.setValue('oneTimeInvoice','N');
        _this.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    } else {
      if(isDirect){
        if(!_this.voInfo.getValue('oneTimeInvoice')) _this.voInfo.setValue('oneTimeInvoice','N');
        _this.voInfo.setValueReadonly('oneTimeInvoice',false);
      }else {
        _this.voInfo.setValue('oneTimeInvoice','N');
        _this.voInfo.setValueReadonly('oneTimeInvoice',true);
      }
    }
  })

}

//保险费用计算方式
const insuranceCostCalculationOnchange = ()=>{
  //保险费用计算方式=我司自行购买/我司代办时，展示出租人保险费用
  //保险费用计算方式=我司自行购买/我司代办时，展示该字段，否则不展示该字段（且字段值为0）；
  // 字段值为系统自动测算，计算公式：

  let insuranceCostCalculation = _this.voInfo.getValue('insuranceCostCalculation');

  if(['1','2','3'].contains(insuranceCostCalculation)){
    _this.voInfo.setValue('insuranceRatio',1);
  }else if(['5'].contains(insuranceCostCalculation)){
    _this.voInfo.setValue('insuranceRatio',0);
  }

  lessorInsuranceCostsCal();

  if(['1','2','3'].contains(insuranceCostCalculation)){
    _this.voInfo.setValueReadonly('lessorInsuranceCosts',false);
    if(props.reading){return;}
    lessorInsuranceCostsCal()
  }else if(['5'].contains(insuranceCostCalculation)){
    _this.voInfo.setValueReadonly('lessorInsuranceCosts',true);
    if(props.reading){return;}
    _this.voInfo.setValue('lessorInsuranceCosts',0);
  }
}

//计算出租人保险费用
const lessorInsuranceCostsCal = ()=>{
  if(props.reading){return;}
  //保险费用计算方式=我司自行购买/我司代办时，展示出租人保险费用
  let insuranceCostCalculation = _this.voInfo.getValue('insuranceCostCalculation');
  if(!['1','2','3','5'].contains(insuranceCostCalculation)){return;}
  //投保金额
  let insuranceAmt = _this.voInfo.getValue('insuranceAmt');
  if(!insuranceAmt){return;}
  //租赁期限
  let leaseTerm = _this.voInfo.getValue('leaseTerm');
  if(!leaseTerm){return;}
  // 【出租人保险费用】=【机损险费用】+【财产险费用】
  // 【机损险费用】=投保金额×机损险年费率*【期限（月）/12】；四舍五入保留2位小数；
  // 【财产险费用】=投保金额×财产险年费率*【期限（月）/12】；四舍五入保留2位小数；
  let macYearRate = _this.voInfo.getValue('macYearRate');
  let assYearRate = _this.voInfo.getValue('assYearRate');

  if (macYearRate === null && assYearRate === null){
    _this.voInfo.setValue('lessorInsuranceCosts',null);
  }else {
    let maCost = parseFloat(numeral(insuranceAmt).multiply(macYearRate).multiply(leaseTerm).divide(12).value().toFixed(2));
    let asCost = parseFloat(numeral(insuranceAmt).multiply(assYearRate).multiply(leaseTerm).divide(12).value().toFixed(2));
    let totalCost = parseFloat(numeral(maCost).add(asCost).value().toFixed(2));
    _this.voInfo.setValue('lessorInsuranceCosts',totalCost);
  }
}

//计息方式
const watchmodeOfInterest = () =>{
  if(props.reading){return;}
  // interest_calc_unit.0 按期计息
  // interest_calc_unit.1 按日计息
  // 租金计期方式 = 不等期 时，默认按日计息，不可修改
  //计息方式
  let modeOfInterest = _this.voInfo.getValue('modeOfInterest');
  //租金计期方式
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  //不等期
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  if('equal_period.1'==rentalPeriodMethod){
    _this.voInfo.setValue('modeOfInterest','interest_calc_unit.1');
    _this.voInfo.setValueReadonly('modeOfInterest',true);
  }
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    // 租金计期方式 = 等期 且 利率表现形式=隐含利率 时，默认按期计息，不可修改
    if('rate_form.2'== interestRateForms){//隐含
      _this.voInfo.setValue('modeOfInterest','interest_calc_unit.0');
      _this.voInfo.setValueReadonly('modeOfInterest',true);
    }

    // 租金计期方式 = 等期 时，若 利率表现形式=明示利率 ，默认按期计息，可修改
    if('rate_form.1'== interestRateForms){//明示
      if (!_this.voInfo.getValue('modeOfInterest')) _this.voInfo.setValue('modeOfInterest','interest_calc_unit.0');
      _this.voInfo.setValueReadonly('modeOfInterest',false);
    }

  }
}

//是否展示每期租金
const watchRentPerPeriod = () =>{
  let rentCalculationMethod = _this.voInfo.getValue('rentCalculationMethod');
  //租金计期方式
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  //租金计算方式=等额租金且 利率表现形式=隐含利率时 每期租金展示
  if(('rate_form.2'== interestRateForms)
    &&('rent_calc_type.2'==rentCalculationMethod)
  ){
      _this.voInfo.setValueReadonly('rentPerPeriod',false);
      _this.voInfo.setItemRequired('rentPerPeriod',true);
  }else{
    _this.voInfo.setValueReadonly('rentPerPeriod',true);
    _this.voInfo.setItemRequired('rentPerPeriod',false);
    if(props.reading){return;}
    nextTick(()=>{
      _this.voInfo.setValue('rentPerPeriod',null);
      _this.voInfo.validateItem('rentPerPeriod')
    })
  }
}

//租金计算方式
const rentCalculationMethodOnChange = () =>{
 
  let rentCalculationMethod = _this.voInfo.getValue('rentCalculationMethod');
  if(rentCalculationMethod==null){
    return;
  }
  //租金计期方式
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
 
  watchRentPerPeriod();
  // ③	租金计期方式=等期 且利率表现形式=明示利率时，可选项为 等额租金/等额本金 ，默认等额租金，可修改；
  // ④	租金计期方式=等期 且利率表现形式=隐含利率时，可选项为 等额租金/自定义租金 ，默认等额租金，可修改；
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    if('rate_form.1'== interestRateForms){//明示

      if(!('rent_calc_type.1'==rentCalculationMethod
        ||'rent_calc_type.2'==rentCalculationMethod)){
          _this.voInfo.setValue('rentCalculationMethod',null);
        nextTick(()=>{
          _this.$Message.error('租金计期方式=等期 且利率表现形式=明示利率时 只能选择 等额租金/等额本金');
        })
      }

    }
    if('rate_form.2'== interestRateForms){//隐含

      if(!('rent_calc_type.2'==rentCalculationMethod
        ||'rent_calc_type.3'==rentCalculationMethod)){
          _this.voInfo.setValue('rentCalculationMethod',null);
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
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod');
  //利率表现形式
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  let allDict = _this.voInfo.getDictItems('RentCalculationMethodDict');
  _this.voInfo.setItemDict('rentCalculationMethod',()=>{
        return allDict;
  })
  //不等期
  if('equal_period.1'==rentalPeriodMethod){
    if('rate_form.1'== interestRateForms){//明示
      _this.voInfo.setValue('rentCalculationMethod','rent_calc_type.4');
      _this.voInfo.setValueReadonly('rentCalculationMethod',true);
    }
    if('rate_form.2'== interestRateForms){//隐含
      _this.voInfo.setValue('rentCalculationMethod','rent_calc_type.3');
      _this.voInfo.setValueReadonly('rentCalculationMethod',true);
    }
  }
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    let rentCalculationMethod = _this.voInfo.getValue('rentCalculationMethod');
    if('rate_form.1'== interestRateForms){//明示
      _this.voInfo.setItemDict('rentCalculationMethod',()=>{
        return allDict.filter(item => ['rent_calc_type.1', 'rent_calc_type.2'].contains(item.code));
      })
      if('rent_calc_type.3'==rentCalculationMethod
        ||'rent_calc_type.4'==rentCalculationMethod
        ||null==rentCalculationMethod
      ){
        _this.voInfo.setValue('rentCalculationMethod','rent_calc_type.2');
      }
      _this.voInfo.setValueReadonly('rentCalculationMethod',false);

    }
    if('rate_form.2'== interestRateForms){//隐含
      _this.voInfo.setItemDict('rentCalculationMethod',()=>{
        return allDict.filter(item => ['rent_calc_type.2', 'rent_calc_type.3'].contains(item.code));
      })
      if('rent_calc_type.1'==rentCalculationMethod
        ||'rent_calc_type.4'==rentCalculationMethod
        ||null==rentCalculationMethod
      ){
      _this.voInfo.setValue('rentCalculationMethod','rent_calc_type.2');
      }
      _this.voInfo.setValueReadonly('rentCalculationMethod',false);
    }
    
  }
  

}


//利率表现形式
const interestRateFormsOnchange = ()=>{
  
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  if('rate_form.1'== interestRateForms){//明示
    _this.voInfo.setItemRequired('annualInterestRate', true);
    if(props.reading){return;}
    _this.voInfo.setValueReadonly('annualInterestRate',false);
  }
  if('rate_form.2'== interestRateForms){//隐含
    _this.voInfo.setItemRequired('annualInterestRate', false);
    nextTick(()=>{
      _this.voInfo.validateItem('annualInterestRate')
    })
    _this.voInfo.setValueReadonly('annualInterestRate',true);
  }
  watchRentCalculationMethod();
  watchmodeOfInterest();
  watchRentPerPeriod();
}

const changeAnnualInterestRate = ()=>{
  if(props.reading){return;}
  let interestRateForms = _this.voInfo.getValue('interestRateForms');
  if('rate_form.2'== interestRateForms){//隐含
    
    _this.voInfo.setValueReadonly('annualInterestRate',true);
    nextTick(()=>{
      // _this.voInfo.setValue('annualInterestRate',null);
      _this.voInfo.validateItem('annualInterestRate')
    })
  }
}

//后收款项
const afterPaymentBuckleOnchange = ()=>{
  if(props.reading){return;}
  let prePaymentBuckle = _this.voInfo.getValue('prePaymentBuckle');
  //若前期款坐扣中已有该选项，则【后收款项】中不可改该选项
  let afterPaymentBuckle = _this.voInfo.getValue('afterPaymentBuckle');
  if(prePaymentBuckle!=null
    &&prePaymentBuckle.split(',').contains(afterPaymentBuckle)){
      _this.voInfo.setValue('afterPaymentBuckle',null);
      _this.$Message.error('前期款坐扣中已有该选项，【后收款项】中不可改该选项');
      return;
  }

  // 选择后，系统校验该码值对应的款项金额是否大于0，若为否则提示“请先录入XXX款项金额！“，XX为选定的字段码值；
  if('6'==afterPaymentBuckle){
    //贴息费
    let supplierDiscountRatioAmt = _this.voInfo.getValue('supplierDiscountRatioAmt');
    if(!supplierDiscountRatioAmt){
      nextTick(()=>{
        _this.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入贴息费款项金额！');
      })
    }
  }
  if('7'==afterPaymentBuckle){
    //销售服务费
    let salesServiceAmt = _this.voInfo.getValue('salesServiceAmt');
    if(!salesServiceAmt){
      nextTick(()=>{
        _this.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入销售服务费款项金额！');
      })
    }
  }
  if('5'==afterPaymentBuckle){
    //第三方咨询服务费
    let thirdPartyConsultingServiceFee = _this.voInfo.getValue('thirdPartyConsultingServiceFee');
    if(!thirdPartyConsultingServiceFee){
      nextTick(()=>{
        _this.voInfo.setValue('afterPaymentBuckle',null);
        _this.$Message.error('请先录入第三方咨询服务费款项金额！');
      })
    }
  }

}


//前期款坐扣
const prePaymentBuckleOnchange = ()=>{
  if(props.reading){return;}
  let prePaymentBuckle = _this.voInfo.getValue('prePaymentBuckle');
  
  //若前期款坐扣中已有该选项，则【后收款项】中不可改该选项
  let afterPaymentBuckle = _this.voInfo.getValue('afterPaymentBuckle');
  if(prePaymentBuckle!=null
  &&prePaymentBuckle.split(',').contains(afterPaymentBuckle)){
    _this.voInfo.setValue('afterPaymentBuckle',null);
  }

  props.param.getCalculateInfo(_this.voInfo.getValue('projAmt'),prePaymentBuckle)
  //8月28日删除此需求
    //则前期款坐扣 勾选第1期租金不可取消，若租金偿还方式为“期末”，则不可勾选第1期租金；
    // let rentRedemptionMethod = _this.voInfo.getValue('rentRedemptionMethod');
  //   if('period_type.1'==rentRedemptionMethod){//期末
    
  //   if('8'== prePaymentBuckle){
  //     nextTick(()=>{
  //       _this.voInfo.setValue('prePaymentBuckle',null);
  //       _this.$Message.error('租金偿还方式为“期末”，不可勾选第1期租金');
  //     })
  //   }
  // }

}

const changeInfo= (properties, values, allValues)=>{
  Object.keys(values).forEach(key=>{
    if(['thirdPartyConsultingServiceFeeRatio','salesServiceChargeRatio','supplierDiscountRatio'].includes(key)){
      let {thirdPartyConsultingServiceFeeRatio,salesServiceChargeRatio,supplierDiscountRatio} = allValues;
      if (thirdPartyConsultingServiceFeeRatio === 0 || thirdPartyConsultingServiceFeeRatio === null) {
        let afterPaymentBuckle = _this.voInfo.getValue('afterPaymentBuckle');
        if (afterPaymentBuckle === '5') _this.voInfo.setValue('afterPaymentBuckle',null);
      }
      if (salesServiceChargeRatio === 0 || salesServiceChargeRatio === null) {
        let afterPaymentBuckle = _this.voInfo.getValue('afterPaymentBuckle');
        if (afterPaymentBuckle === '7') _this.voInfo.setValue('afterPaymentBuckle',null);
      }
      if (supplierDiscountRatio === 0 || supplierDiscountRatio === null) {
        let afterPaymentBuckle = _this.voInfo.getValue('afterPaymentBuckle');
        if (afterPaymentBuckle === '6') _this.voInfo.setValue('afterPaymentBuckle',null);
      }
    }
  })

}

//租金偿还方式
const rentRedemptionMethodOnchange = ()=>{
  //8月28日删除此需求
  return
  if(props.reading){return;}

  //若租金偿还方式为“期初”，
  //则前期款坐扣 勾选第1期租金不可取消，若租金偿还方式为“期末”，则不可勾选第1期租金；
  
  let rentRedemptionMethod = _this.voInfo.getValue('rentRedemptionMethod')
  if('period_type.0'==rentRedemptionMethod){//期初
    _this.voInfo.setValue('prePaymentBuckle','8');
    _this.voInfo.setValueReadonly('prePaymentBuckle',true);
  }else{
    let prePaymentBuckle = _this.voInfo.getValue('prePaymentBuckle');
    if('8'== prePaymentBuckle){
      _this.voInfo.setValue('prePaymentBuckle',null);
    }
    
    _this.voInfo.setValueReadonly('prePaymentBuckle',false);
  }
}

//以票抵租
const rentByTicketOnchange = ()=>{
  //9月3日取消这几个组件在前端得展示
  return;
  let rentByTicket = _this.voInfo.getValue('rentByTicket')
  if('Y'==rentByTicket){
    _this.voInfo.setItemVisible('isSilverTicketExpired',true);
    _this.voInfo.setItemVisible('customerSilverTicketFee',true);
    _this.voInfo.setItemRequired("isSilverTicketExpired",true);
    if(props.reading){return;}
    _this.voInfo.setValue('isSilverTicketExpired','N');
  }else{
    _this.voInfo.setItemVisible('isSilverTicketExpired',false);
    _this.voInfo.setItemRequired("isSilverTicketExpired",false);
    _this.voInfo.setItemVisible('customerSilverTicketFee',false);
  }

}

//项目金额
const projAmtOnchange = (value)=>{
  props.param.pushProjAmt&&props.param.pushProjAmt(_this.relationType + _this.relationId,value);
  props.param.getCalculateInfo&&props.param.getCalculateInfo(value,_this.voInfo.getValue('prePaymentBuckle'))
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
  let downPayment = _this.voInfo.getValue('downPayment');
  let projAmt = _this.voInfo.getValue('projAmt');
  if(projAmt&&projAmt >0 &&downPayment && downPayment>=0){
    let downPaymentRatio = numeral(downPayment).divide(projAmt);
    _this.voInfo.setValue('downPaymentRatio',downPaymentRatio.value());
  }else{
    _this.voInfo.setValue('downPaymentRatio',null);
  }
}
//承租人保证金
const lesseeDepositOnchange = ()=>{
  if(props.reading){return;}
  let lesseeDepositAmt = _this.voInfo.getValue('lesseeDepositAmt')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&lesseeDepositAmt){
    let lesseeDepositRatio = numeral(lesseeDepositAmt).divide(projAmt).value();
    _this.voInfo.setValue('lesseeDepositRatio',lesseeDepositRatio);
    _this.voInfo.setItemRequired('isLesseeDepositDeduction',true);
  }else{
    _this.voInfo.setValue('lesseeDepositRatio',null);
    _this.voInfo.setItemRequired('isLesseeDepositDeduction',false);
    nextTick(()=>{
      _this.voInfo.setValue('isLesseeDepositDeduction','');
    })
  }
}
//第三方保证金
const thirdPartyMarginOnchange = ()=>{
  if(props.reading){return;}
  let thirdPartyMarginAmount = _this.voInfo.getValue('thirdPartyMarginAmount')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&thirdPartyMarginAmount){
    let thirdPartyMarginRatio = numeral(thirdPartyMarginAmount).divide(projAmt).value();
    _this.voInfo.setValue('thirdPartyMarginRatio',thirdPartyMarginRatio);
    _this.voInfo.setItemRequired('isThirdPartyMarginDeduction',true);
  }else{
    _this.voInfo.setValue('thirdPartyMarginRatio',null);
    _this.voInfo.setItemRequired('isThirdPartyMarginDeduction',false);
    nextTick(()=>{
      _this.voInfo.setValue('isThirdPartyMarginDeduction','');
    })
  }
}
//承租人咨询服务费
const tenantConsultingServiceFeeOnchange = ()=>{
  if(props.reading){return;}
  let tenantConsultingServiceFee = _this.voInfo.getValue('tenantConsultingServiceFee')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&tenantConsultingServiceFee){
    let tenantConsultingServiceFeeRatio = numeral(tenantConsultingServiceFee).divide(projAmt).value();
    _this.voInfo.setValue('tenantConsultingServiceFeeRatio',tenantConsultingServiceFeeRatio);
  }else{
    _this.voInfo.setValue('tenantConsultingServiceFeeRatio',null);
  }
}
//第三方咨询服务费
const thirdPartyConsultingServiceFeeOnchange = ()=>{
  if(props.reading){return;}
  let thirdPartyConsultingServiceFee = _this.voInfo.getValue('thirdPartyConsultingServiceFee')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&thirdPartyConsultingServiceFee){
    let thirdPartyConsultingServiceFeeRatio = numeral(thirdPartyConsultingServiceFee).divide(projAmt).value();
    _this.voInfo.setValue('thirdPartyConsultingServiceFeeRatio',thirdPartyConsultingServiceFeeRatio);
  }else{
    _this.voInfo.setValue('thirdPartyConsultingServiceFeeRatio',null);
  }
  valiExtraFees();
}
//销售服务费
const salesServiceChargeOnchange = ()=>{
  if(props.reading){return;}
  let salesServiceAmt = _this.voInfo.getValue('salesServiceAmt')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&salesServiceAmt){
    let salesServiceChargeRatio = numeral(salesServiceAmt).divide(projAmt).value();
    _this.voInfo.setValue('salesServiceChargeRatio',salesServiceChargeRatio);
  }else{
    _this.voInfo.setValue('salesServiceChargeRatio',null);
  }
  valiExtraFees();
}
//贴息费
const supplierDiscountOnchange = ()=>{
  if(props.reading){return;}
  let supplierDiscountRatioAmt = _this.voInfo.getValue('supplierDiscountRatioAmt')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&supplierDiscountRatioAmt){
    let supplierDiscountRatio = numeral(supplierDiscountRatioAmt).divide(projAmt).value();
    _this.voInfo.setValue('supplierDiscountRatio',supplierDiscountRatio);
  }else{
    _this.voInfo.setValue('supplierDiscountRatio',null);
  }
  valiExtraFees();
}

//贴息费比例
const supplierDiscountRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let supplierDiscountRatio = _this.voInfo.getValue('supplierDiscountRatio')
  // let projAmt = _this.voInfo.getValue('projAmt')
  // if(projAmt&&supplierDiscountRatio){
  //   let supplierDiscountRatioAmt = numeral(projAmt).multiply(supplierDiscountRatio).value();
  //   _this.voInfo.setValue('supplierDiscountRatioAmt',supplierDiscountRatioAmt);
  // }else{
  //   _this.voInfo.setValue('supplierDiscountRatioAmt',null);
  // }
  // valiExtraFees()
}


//销售服务费比例
const salesServiceChargeRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let salesServiceChargeRatio = _this.voInfo.getValue('salesServiceChargeRatio')
  // let projAmt = _this.voInfo.getValue('projAmt')
  // if(projAmt&&salesServiceChargeRatio){
  //   let salesServiceAmt = numeral(projAmt).multiply(salesServiceChargeRatio).value();
  //   _this.voInfo.setValue('salesServiceAmt',salesServiceAmt);
  // }else{
  //   _this.voInfo.setValue('salesServiceAmt',null);
  // }
  // valiExtraFees()
}


//第三方咨询服务费比例
const thirdPartyConsultingServiceFeeRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let thirdPartyConsultingServiceFeeRatio = _this.voInfo.getValue('thirdPartyConsultingServiceFeeRatio')
  // let projAmt = _this.voInfo.getValue('projAmt')
  // if(projAmt&&thirdPartyConsultingServiceFeeRatio){
  //   let thirdPartyConsultingServiceFee = numeral(projAmt).multiply(thirdPartyConsultingServiceFeeRatio).value();
  //   _this.voInfo.setValue('thirdPartyConsultingServiceFee',thirdPartyConsultingServiceFee);
  // }else{
  //   _this.voInfo.setValue('thirdPartyConsultingServiceFee',null);
  // }
  // valiExtraFees();
}

//承租人咨询服务费比例
const tenantConsultingServiceFeeRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let tenantConsultingServiceFeeRatio = _this.voInfo.getValue('tenantConsultingServiceFeeRatio')
  // let projAmt = _this.voInfo.getValue('projAmt')
  // if(projAmt&&tenantConsultingServiceFeeRatio){
  //   let tenantConsultingServiceFee = numeral(projAmt).multiply(tenantConsultingServiceFeeRatio).value();
  //   _this.voInfo.setValue('tenantConsultingServiceFee',tenantConsultingServiceFee);
  // }else{
  //   _this.voInfo.setValue('tenantConsultingServiceFee',null);
  // }
}

//第三方保证金比例
const thirdPartyMarginRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let thirdPartyMarginRatio = _this.voInfo.getValue('thirdPartyMarginRatio')
  // let projAmt = _this.voInfo.getValue('projAmt')
  // if(projAmt&&thirdPartyMarginRatio){
  //   let thirdPartyMarginAmount = numeral(projAmt).multiply(thirdPartyMarginRatio).value();
  //   _this.voInfo.setValue('thirdPartyMarginAmount',thirdPartyMarginAmount);
  //   _this.voInfo.setItemRequired('isThirdPartyMarginDeduction',true);
  // }else{
  //   _this.voInfo.setValue('thirdPartyMarginAmount',null);
  //   _this.voInfo.setItemRequired('isThirdPartyMarginDeduction',false);
  //   nextTick(()=>{
  //     _this.voInfo.setValue('isThirdPartyMarginDeduction','');
  //   })
  //
  // }
}

//投保比例
const insuranceRatioOnchange = ()=>{
  if(props.reading){return;}
  let insuranceRatio = _this.voInfo.getValue('insuranceRatio')
  let projAmt = _this.voInfo.getValue('projAmt')
  if(projAmt&&insuranceRatio){
    let insuranceAmt = numeral(projAmt).multiply(insuranceRatio).value();
    _this.voInfo.setValue('insuranceAmt',insuranceAmt);
  }else{
    _this.voInfo.setValue('insuranceAmt',null);
  }
}

//承租人保证金比例
const lesseeDepositRatioOnchange = ()=>{
  // if(props.reading){return;}
  // let lesseeDepositRatio = _this.voInfo.getValue('lesseeDepositRatio')
  // let projAmt = _this.voInfo.getValue('projAmt')
  // if(projAmt&&lesseeDepositRatio){
  //   let lesseeDepositAmt = numeral(projAmt).multiply(lesseeDepositRatio).value();
  //   _this.voInfo.setValue('lesseeDepositAmt',lesseeDepositAmt);
  //   _this.voInfo.setItemRequired('isLesseeDepositDeduction',true);
  // }else{
  //   _this.voInfo.setValue('lesseeDepositAmt',null);
  //   _this.voInfo.setItemRequired('isLesseeDepositDeduction',false);
  //   nextTick(()=>{
  //     _this.voInfo.setValue('isLesseeDepositDeduction','');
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
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod')
  //年还租次数
  let yearsRent = _this.voInfo.getValue('yearsRent')
  //租赁期限
  let leaseTerm = _this.voInfo.getValue('leaseTerm')
  //等期
  if('equal_period.0'==rentalPeriodMethod){
    _this.voInfo.setValueReadonly('totalPeriod',true);
    if(leaseTerm && yearsRent){//已填租赁期限
      let totalPeriod = numeral(leaseTerm).multiply(yearsRent).divide(12).value();
      if(!Number.isInteger(totalPeriod)){
        _this.voInfo.setValue('totalPeriod',null);
        let msg = '总期数不为整数，请检查租赁期限与年还租次数，若非等期现金流，请选择不等期方式！';
        _this.$Modal.error({
          title: '总期数',
          content: msg
        });
      }else{
        _this.voInfo.setValue('totalPeriod',totalPeriod);
      }

    }else{
      // _this.voInfo.setValue('totalPeriod',null);
    }

  }

  if('equal_period.1'==rentalPeriodMethod){
    // _this.voInfo.setValue('totalPeriod',null);
    _this.voInfo.setValueReadonly('totalPeriod',false);
  }

}

//租赁期限
const leaseTermOnchange = ()=>{
  watchTotalPeriod();
  let leaseTerm = _this.voInfo.getValue('leaseTerm');
  _this.putLeaseTerm(leaseTerm);
  //计算出租人保险金额
  lessorInsuranceCostsCal();
}

//年还租次数
const yearsRentOnchange = () => {
  if(props.reading){return;}
  _this.voInfo.setValue('rentFreq',null);
  let rentalPeriodMethod = _this.voInfo.getValue('rentalPeriodMethod')
  let yearsRent = _this.voInfo.getValue('yearsRent')
  if('equal_period.0'==rentalPeriodMethod){
    if(_this.voInfo.getValue('yearsRent')){
      _this.voInfo.setValue('rentFreq',(yearsRent+''));
    }
  }else if('equal_period.1'==rentalPeriodMethod){
    _this.voInfo.setValue('rentFreq','0');
  }
  watchTotalPeriod();
}

//租金计期方式
const rentalPeriodMethodOnchange = () => {
  let value = _this.voInfo.getValue('rentalPeriodMethod')
  if('equal_period.0'==value){
    _this.voInfo.setValueReadonly('yearsRent',false);
    _this.voInfo.setItemRequired('yearsRent',true);
    //9月23日 租金偿还方式改为一直显示 必输
    // _this.voInfo.setValueReadonly('rentRedemptionMethod',false);
    // _this.voInfo.setItemRequired('rentRedemptionMethod',true);
    if(props.reading){return;}
    //等期
    if(!_this.voInfo.getValue('yearsRent')){
      _this.voInfo.setValue('yearsRent',12);
    }
    
  }else{
    _this.voInfo.setValueReadonly('yearsRent',true);
    _this.voInfo.setItemRequired('yearsRent',false);
    //9月23日 租金偿还方式改为一直显示 必输
    // _this.voInfo.setValueReadonly('rentRedemptionMethod',true);
    // _this.voInfo.setItemRequired('rentRedemptionMethod',false);
    if(props.reading){return;}
    // nextTick(()=>{
      _this.voInfo.setValue('yearsRent',null);
      _this.voInfo.validateItem('yearsRent');
      //9月23日 租金偿还方式改为一直显示 必输
      // _this.voInfo.setValue('rentRedemptionMethod',null);
      // _this.voInfo.validateItem('rentRedemptionMethod')
    // })
    
  }
  watchTotalPeriod();
  watchRentCalculationMethod();
  watchmodeOfInterest();
}

//首付比例
const downPaymentRatioOnchange = () => {
  // if(props.reading){return;}
  // let downPaymentRatio = _this.voInfo.getValue('downPaymentRatio');
  // let projAmt = _this.voInfo.getValue('projAmt');
  // if(projAmt&&projAmt >0 &&downPaymentRatio && downPaymentRatio>=0){
  //   let downPayment = numeral(downPaymentRatio).multiply(projAmt);
  //   _this.voInfo.setValue('downPayment',downPayment.value());
  // }else{
  //   _this.voInfo.setValue('downPayment',null);
  // }

}

const beforeSubmit = () => {
  return new Promise((reslove,reject)=>{
    const value = _this.voInfo.getValue('isLesseeDepositDeduction');
    const value1 = _this.voInfo.getValue('lesseeDepositAmt');
    const value2 = _this.voInfo.getValue('isThirdPartyMarginDeduction');
    const value3 = _this.voInfo.getValue('thirdPartyMarginAmount');
    const salesServiceAmt = _this.voInfo.getValue('salesServiceAmt');
    const supplierDiscountRatioAmt = _this.voInfo.getValue('supplierDiscountRatioAmt');

    // const commissionAmt = _this.voInfo.getValue('commissionAmt');
    const tenantConsultingServiceFee = _this.voInfo.getValue('tenantConsultingServiceFee');
    const otherIncome = _this.voInfo.getValue('otherIncome');

    //若当前的业务类型为【回租-不动产】、【回租-有形动产】，则系统强控【手续费】/【承租人咨询服务费】/【其他收入】=0，若任一不为0则报错提示“【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！”
    let back = (_this.bizType)&&['BACK_LEASE_MOV','BACK_LEASE_IMMOV'].includes(_this.bizType)
    // if (back && commissionAmt !== '' && commissionAmt !== null && commissionAmt !== 0){
    //   reject('【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！')
    // }
    if (back && tenantConsultingServiceFee !== '' && tenantConsultingServiceFee !== null && tenantConsultingServiceFee !== 0){
      reject('【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！')
    }
    if (back && otherIncome !== '' && otherIncome !== null && otherIncome !== 0){
      reject('【回租-不动产】/【回租-有形动产】项目，手续费/承租人咨询服务费/其他收入必须为0！')
    }

    let isDirect = (_this.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(_this.bizType)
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
      Promise.all([_this.voInfo.saveData()]).then(r=>{
        _this.voInfo.refresh({},null,false);
        reslove()
      }).catch(e=>{
        reject(e)
      })
    }
  })
}

const saveCalculateInfo = (cb) => {
  return new Promise((resovle,reject)=>{
    Promise.all([_this.voInfo.saveWithoutValidate()]).then(r=>{
      _this.voInfo.refresh({},null,false);
      resovle()
    }).catch(e=>{
      reject(e)
    })
  })
}
const refreshInsuranceRate = (bizDirectionSmall,bizType) =>{
  _this.$rest.get(`/insurance/getParamDTO?bizDirectionSmall=${bizDirectionSmall}&bizType=${bizType}`,undefined,undefined,'pre').then(r=>{
    if(r.code==='00000000')
    _this.voInfo.setValue('assYearRate',r.data.assYearRate)
    _this.voInfo.setValue('macYearRate',r.data.macYearRate)
    lessorInsuranceCostsCal()

  })
}
const refresh = () => {
  // 解决导入明示利率转导入隐含利率，每期租金下报红色提示
  _this.voInfo.setItemRequired('rentPerPeriod',false);
  nextTick(()=>{
    _this.voInfo.refresh();
  })
}
const setRefresh =(flag) =>{
  state.refresh = flag
}
const _renderCalculateInfo = () => {
  if(state.refresh){
    return null
  }
  return (
      <DetailInfo
          dataFormId="credit-CopyCalculateInfo"
          dataReady={dataReady}
          formReady={formReady}
          saveMessageEnable={false}
          onValuesChange={changeInfo}
          contextPath={'pre'}
          params={{
            projManageId:props.param.projManageId,
            relationType:props.param.relationType,
            relationId:props.param.relationId}}
          reading={state.readOnly}
      />
  )
}

defineExpose({
  // 暴露方法供父组件调用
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
