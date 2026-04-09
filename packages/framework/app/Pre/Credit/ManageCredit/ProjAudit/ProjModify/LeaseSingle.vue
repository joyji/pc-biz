<template>
  <component :is='_renderLeaseInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components";
import { onUnmounted, nextTick } from "vue";
import dayjs from "dayjs";

import numeral from "numeral";

const props = defineProps(["param","reading"])
const _this  = getCurrentInstance().proxy;

let insThis = {};

insThis.projManageId  = props.param.projManageId 
insThis.relationType  = props.param.relationType 
insThis.relationId  = props.param.relationId 
insThis.leaseId  = props.param.leaseId 
insThis.bizType = props.param.bizType 
insThis.bizDirectionBig = props.param.bizDirectionBig
insThis.colShowHide = props.param.colShowHide
insThis.supCustId = props.param.supCustId
insThis.supCustName = props.param.supCustName

const isRequestBrand=ref(false);

// 清理
onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
});

const state = reactive({
  readOnly:props.reading,
  showSupply:false,
  isDirect:false,
  bizDirectionBig:null,
  ifBackLease: false,
  ifNewBackLease: false,
})
state.bizType = insThis.bizType
state.bizDirectionBig = insThis.bizDirectionBig

const refreshComm = () => {
  state.showSupply = (state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV','FORMAL_BACK_LEASE_INVOICE','FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  state.isDirect = (state.bizType)&&['DIRECT_LEASE_MOV_DOM','DIRECT_LEASE_MOV_EXT','DIRECT_LEASE_IMMOV'].includes(state.bizType);
  // 纯回
  state.ifBackLease = (state.bizType) && ['BACK_LEASE_MOV', 'BACK_LEASE_IMMOV'].includes(state.bizType);
  // 新品回
  state.ifNewBackLease = (state.bizType) && state.bizType === 'BACK_OF_NEW_LEASE_MOV';
  // state.showSupply = true
  // state.isDirect = false
}

const formReady = (voInfo) =>{
  insThis.voInfo = voInfo
  insThis.voInfo.setValue('bizType',state.bizType);
  refreshComm();

  // 纯回才展示设备成色字段
  if (state.ifBackLease) {
    insThis.voInfo.setItemVisible("equipCondition", true);

    // 纯 回且 创新普惠必填
    if (state.bizDirectionBig === '02') {
      insThis.voInfo.setItemRequired('equipCondition',true);
    }
    else {
      insThis.voInfo.setItemRequired('equipCondition',false);
    }
  }
  else {
    insThis.voInfo.setItemVisible("equipCondition", false);
    insThis.voInfo.setItemRequired('equipCondition',false);
  }

  insThis.voInfo.addValidate('amtDiscont', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value==null||(parseFloat(value) >= 0&&parseFloat(value) <= 1)) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须为( 0-1 )的数值'
        })
        
      }
    })
  });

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

  insThis.voInfo.addValidate('beforeToday', (value, object) => {
    
    return new Promise((resolve, reject) => {
      const today = new Date();
      today.setHours(24,0,0,0);
      if (value==null||(Date.parse(value) ) < today.getTime()) {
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
      const today = new Date();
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

  setEquipSellerChoose();

  insThis.voInfo.setItemOnChange('unitPrice',watchTotalPrice);
  insThis.voInfo.setItemOnChange('quantity',quantityOnchange);
  insThis.voInfo.setItemOnChange('buyUnitPrice',watchBuyTotalPrice);
  insThis.voInfo.setItemOnChange('deliveryTimeWay',deliveryTimeWayOnchange);
  insThis.voInfo.setItemOnChange('dateNode',deliveryTimeWatch);
  insThis.voInfo.setItemOnChange('deliveryWay',deliveryTimeWatch);
  insThis.voInfo.setItemOnChange('timeNode',deliveryTimeWatch);
  insThis.voInfo.setItemOnChange('discountFactor',watchDiscountFactor);
  insThis.voInfo.setItemOnChange('brandName',brandNameChange);
  insThis.voInfo.setItemOnChange('equipType',brandNameChange);
  insThis.voInfo.setItemOnChange("buyTime",buyTimeChange);
  insThis.voInfo.setItemOnChange("equipCondition",equipConditionChange);

  valueShow();
  setRequired();

  const deviceSetAddress = insThis.voInfo.getValue('deviceSetAddress');
  const equipmentDeliveryAddress = insThis.voInfo.getValue('equipmentDeliveryAddress');
  setRemarkRequired(deviceSetAddress, equipmentDeliveryAddress);

  insThis.voInfo.setItemOnChange("equipmentDeliveryAddress",(text)=>{
    const deviceSetAddress = insThis.voInfo.getValue('deviceSetAddress');
    setRemarkRequired(text, deviceSetAddress);
  });

  insThis.voInfo.setItemOnChange("deviceSetAddress",(text)=>{
    const equipmentDeliveryAddress = insThis.voInfo.getValue('equipmentDeliveryAddress');
    setRemarkRequired(text, equipmentDeliveryAddress);
  });

}

const setRemarkRequired  = (addr1, addr2) => {
  if (state.showSupply) {
    const reg = /[!！@#$%^*&\s+]/g;

    const address1 = addr1 && addr1.replaceAll('（', '(').replaceAll('）', ')').replaceAll(reg, '').toLowerCase();
    const address2 = addr2 && addr2.replaceAll('（', '(').replaceAll('）', ')').replaceAll(reg, '').toLowerCase();

    if (address1 !== address2) {
      insThis.voInfo.setItemRequired('remark', true);
    } else {
      insThis.voInfo.setItemRequired('remark', false);
    }
  }
  else {
    insThis.voInfo.setItemRequired('remark', false);
  }
}

const valueShow = ()=>{
  const showSupply = state.showSupply;
  const columenShowHide = insThis.colShowHide;

  if(showSupply){
    columenShowHide.forEach(x=>insThis.voInfo.setItemVisible(x.c,(x.s)));
  }else{
    columenShowHide.forEach(x=>insThis.voInfo.setItemVisible(x.c,(!x.s)));
  }
  insThis.voInfo.setItemVisible('model',true)

  showDeviceReg();
  
}
const showDeviceReg=()=>{
// deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
const bizBig = (state.bizDirectionBig === '01')
  if(state.showSupply&&bizBig){
    insThis.voInfo.setItemVisible('deviceRegistrationNo',true);
    insThis.voInfo.setItemVisible('isObtainAuthorization',true);
  }else{
    insThis.voInfo.setItemVisible('deviceRegistrationNo',false);
    insThis.voInfo.setItemVisible('isObtainAuthorization',false);
  }
}

const setRequired = ()=>{
  const showSupply = state.showSupply;
  const isDirect = state.isDirect
  insThis.voInfo.setItemRequired('deliveryTimeWay',false);
  if(showSupply){
    if(isDirect){
      // 交付时间填写方式  质量保证期（月） 直租时，该字段必填； 贸易类型
      insThis.voInfo.setItemRequired('deliveryTimeWay',true);
      insThis.voInfo.setItemRequired('tradeType',true);
      insThis.voInfo.setItemRequired('warrantyPeriod',true);
      insThis.voInfo.setItemRequired('isProvideLongService',true);
      insThis.voInfo.setItemRequired('isProvideLockService',true);
      // insThis.voInfo.setItemRequired('specificationModel',true);
      insThis.voInfo.setItemRequired('model',true);
      insThis.voInfo.setItemRequired('unitPrice',true);
      insThis.voInfo.setItemRequired('tradeType',true);
      insThis.voInfo.setItemRequired('supplierName',true);
      insThis.voInfo.setItemRequired('producerName',true);
      insThis.voInfo.setItemRequired('equipmentDeliveryAddress',true);
      insThis.voInfo.setItemRequired('deviceSetAddress',true);
      insThis.voInfo.setItemRequired('equipmentSource',true);
    } else {
      insThis.voInfo.setItemRequired('equipmentSource',true);
      // insThis.voInfo.setItemRequired('specificationModel',true);
      insThis.voInfo.setItemRequired('model',true);
      insThis.voInfo.setItemRequired('unitPrice',true);
      insThis.voInfo.setItemRequired('tradeType',true);
      insThis.voInfo.setItemRequired('producerName',true);
      insThis.voInfo.setItemRequired('equipmentDeliveryAddress',true);
    }

  }else{
    insThis.voInfo.setItemRequired('model',true);
    insThis.voInfo.setItemRequired('buyUnitPrice',true);
    insThis.voInfo.setItemRequired('equipSeller',true);
    insThis.voInfo.setItemRequired('invoiceNo',true);
    insThis.voInfo.setItemRequired('buyTime',true);
  }
}

//数量
const quantityOnchange = ()=>{
  watchTotalPrice();
  watchBuyTotalPrice();
}

//折扣系数
const watchDiscountFactor = () =>{
  //折扣系数
  let discountFactor =  insThis.voInfo.getValue('discountFactor');
  //购买单价（元）
  let buyUnitPrice =  insThis.voInfo.getValue('buyUnitPrice');
  //数量
  let quantity =  insThis.voInfo.getValue('quantity');
  if(discountFactor&&quantity&&buyUnitPrice){
    // discountedUnitPrice 折后单价 
    let discountedUnitPrice = numeral(buyUnitPrice).multiply(discountFactor).value();
    insThis.voInfo.setValue('discountedUnitPrice',discountedUnitPrice);
    //discountedTotlePrice 折后总价
    let discountedTotlePrice = numeral(buyUnitPrice).multiply(discountFactor).multiply(quantity).value();
    insThis.voInfo.setValue('discountedTotlePrice',discountedTotlePrice);

  }else{
    insThis.voInfo.setValue('discountedUnitPrice',null);
    insThis.voInfo.setValue('discountedTotlePrice',null);
  }

}

const buyTimeChange = async (buyTime)=>{
  const equipCondition = insThis.voInfo.getValue('equipCondition');

  // 转为 yyyy-MM-dd 格式
  const createdTime = dayjs(insThis.procCreatedTime).format('YYYY-MM-DD');
  // 纯回才需要计算折扣系数
  if (buyTime && state.ifBackLease) {

    if (buyTime > createdTime) {
      _this.$Message.error('购买时间不应大于授信流程发起/结束时间！');
      return ;
    }

    try {
      const discountFactorRes = await _this.$rest.post(`/leasereview/calBackLeaseDiscountFactor`, {
        startDate: buyTime,
        endDate: createdTime,
        bizDirectionBig: insThis.bizDirectionBig,
        bizType: state.bizType,
        equipCondition
      }, {}, 'prod');
      insThis.voInfo.setValue('discountFactor', discountFactorRes.data);
    } catch (e) {
      _this.$message.error(e.message);
    }

  }
}

const equipConditionChange = async (equipCondition)=>{
  const buyTime = insThis.voInfo.getValue('buyTime');

  // 转为 yyyy-MM-dd 格式
  const createdTime = dayjs(insThis.procCreatedTime).format('YYYY-MM-DD');
  // 纯回才需要计算折扣系数
  if (buyTime && equipCondition && state.ifBackLease) {

    if (buyTime > createdTime) {
      _this.$Message.error('购买时间不应大于授信流程发起/结束时间！');
      return ;
    }

    try {
      const discountFactorRes = await _this.$rest.post(`/leasereview/calBackLeaseDiscountFactor`, {
        startDate: buyTime,
        endDate: createdTime,
        bizDirectionBig: insThis.bizDirectionBig,
        bizType: state.bizType,
        equipCondition
      }, {}, 'prod');
      insThis.voInfo.setValue('discountFactor', discountFactorRes.data);
    } catch (e) {
      _this.$message.error(e.message);
    }
  }
}

const initEquipmentDeliveryAddress = () =>{
  _this.$rest.get(`/pre/projCredit/cust/findCutomerInfoByCustId/${props.param.lesseeId}`)
      .then((data) => {
        if (data && data.data && data.data.bizAddressDetail) {
          let nameAddress = JSON.parse(data.data.bizAddressDetail).nameAddress;
          if (JSON.parse(data.data.bizAddressDetail).detailAddress == undefined) {
          } else {
            nameAddress +=JSON.parse(data.data.bizAddressDetail).detailAddress
          }
          insThis.voInfo.setValue('equipmentDeliveryAddress',nameAddress+'（'+data.data.custName+'）');
          insThis.voInfo.setValue('deviceSetAddress',nameAddress+'（'+data.data.custName+'）');
        }
      });
}

//通过名称获取设备编号和评级结果
const brandNameChange = () =>{
  if (isRequestBrand && isRequestBrand.value === true) return
  let brandName =  insThis.voInfo.getValue('brandName');
  let equipType =  insThis.voInfo.getValue('equipType');
  if(brandName){
    _this.$rest.get(`/brand/getBrandByName/${brandName}`, {}, {}, 'prod').then(res => {
      if (res && res.code === '00000000') {
        // insThis.voInfo.setValue('brandCode', res?.data?.brandId);
        let brandId = res?.data?.brandCode;
        insThis.voInfo.setValue('brandId', res?.data?.brandCode);
        if(brandId&&equipType){
          _this.$rest.get(`/brand/getBrandEquipRatingByCodeAndTypeQD/${brandId}/${equipType}`, {}, {}, 'prod').then(res => {
            if (res && res.code === '00000000') {
              insThis.voInfo.setValue('brandRating', res?.data);
            }
          });
        }else{
          insThis.voInfo.setValue('brandRating', '');
        }
      }
    });
  } else {
    insThis.voInfo.setValue('brandId', '');
    insThis.voInfo.setValue('brandRating', '');
  }
}

//单价（RMB）
const watchTotalPrice = ()=>{
  let quantity =  insThis.voInfo.getValue('quantity');
  let unitPrice =  insThis.voInfo.getValue('unitPrice');
  if(unitPrice&&quantity){
    let totalPrice = numeral(unitPrice).multiply(quantity).value();
    insThis.voInfo.setValue('totalPrice',totalPrice);
  }else{
    insThis.voInfo.setValue('totalPrice',null);
  }
  let priceUpperLimit = insThis.voInfo.getValue('priceUpperLimit');
  let priceLowerLimit = insThis.voInfo.getValue('priceLowerLimit');

  if (insThis.voInfo.getValue('equipmentCode')&&insThis.voInfo.getValue('unitPrice')){
    if(unitPrice<priceLowerLimit){
      insThis.voInfo.setValue('isExceedPriceLimit','low');
    }else if(unitPrice>priceUpperLimit){
      insThis.voInfo.setValue('isExceedPriceLimit','upper');
    }else{
      insThis.voInfo.setValue('isExceedPriceLimit','none');
    }
  }
}

//购买单价（元）
const watchBuyTotalPrice = ()=>{
  let quantity =  insThis.voInfo.getValue('quantity');
  let buyUnitPrice =  insThis.voInfo.getValue('buyUnitPrice');
  if(buyUnitPrice&&quantity){
    let buyTotalPrice = numeral(buyUnitPrice).multiply(quantity).value();
    insThis.voInfo.setValue('buyTotalPrice',buyTotalPrice);
  }else{
    insThis.voInfo.setValue(null);
  }
  watchDiscountFactor();
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  insThis.voInfo.setValue('bizType',state.bizType);
  if(!insThis.voInfo.getValue('relationType')){
    insThis.voInfo.setValue('relationType',insThis.relationType)
    insThis.voInfo.setValue('relationId',insThis.relationId)
  }

  if (state.ifNewBackLease && !insThis.voInfo.getValue('discountFactor') && insThis.voInfo.getValue('discountFactor') !==0) {
    insThis.voInfo.setValue('discountFactor', 1);
  }

  equipmentShortName();
  
  let uniqueIdentifier = insThis.voInfo.getValue('uniqueIdentifier');
  if(uniqueIdentifier){
    setChoosed();
  }

  let brandCanChange = insThis.voInfo.getValue('brandCanChange');
  if('N'==brandCanChange){
    insThis.voInfo.setValueReadonly('brandName',true);
    insThis.voInfo.setValueReadonly('producerName',true);
  }else{
    setBrandNameCanChoose();
    setProducerNameChoose();
  }

  deliveryTimeWayOnchange();
  deliveryTimeWatch();
  if(!insThis.leaseId){
    insThis.voInfo.setValue('supplierName',insThis.supCustName);
    insThis.voInfo.setValue('supplierId',insThis.supCustId);
    insThis.voInfo.setValue('supplierGrade',props.param.supplierRating);
    isFirstCooperation(insThis.supCustId);
    initEquipmentDeliveryAddress()
  }
}

//交付时间
const deliveryTimeWatch=()=>{
  let deliveryTimeWay = insThis.voInfo.getValue('deliveryTimeWay');
  let dateNode = insThis.voInfo.getValue('dateNode');
  let deliveryWay = insThis.voInfo.getValue('deliveryWay');
  let timeNode = insThis.voInfo.getValue('timeNode');
  insThis.voInfo.setValue('deliveryTime',null);

  if(deliveryTimeWay){
    if('date'==deliveryTimeWay){
      // 录入【交付方式、时间节点】后，自动反显，格式“交付时间+前”，例：日期节点=2024-2-8，交付时间= “ 2024年2月8日前”；
      if(dateNode){
        let day = new Date(Date.parse(dateNode));
        let content = day.getFullYear() + '年' + (day.getMonth()+1) + '月' + day.getDate() + '日前'
        insThis.voInfo.setValue('deliveryTime',content);
      }
    }else{
      //录入【交付方式、时间节点】后，自动反显，格式“买方支付【交付方式】设备购买价款后【时间节点】日内”；
      // 例：交付方式=全部、时间节点=3，则交付时间=买方支付【全部】设备购买价款后【3】日内”；
      if(deliveryWay&&timeNode){
        let dict =insThis.voInfo.getDictItems('deliveryWay')
        let deliveryWayName =dict.find(x=>x.code == deliveryWay).name
        let content = '买方支付' + '【' +deliveryWayName +'】' +'设备购买价款后【' +timeNode +'】' + '日内';
        insThis.voInfo.setValue('deliveryTime',content);
      }
    }

  }

}

const isFirstCooperation = (custId) =>{
  _this.$rest.get(`/pre/projCredit/sup/findContractBySupId/${custId}`)
      .then((data) => {
        if (data && data.data) {
          insThis.voInfo.setValue('isFirstCooperation','N');
        } else {
          insThis.voInfo.setValue('isFirstCooperation','Y');
        }
      });
}
const equipListDataReady = (volist)=>{
  const data = volist.getData();
  volist.setHeaderTemplate(data.length ? [] : [
    <div style="font-weight: bold; color:red;margin-right: 20px;">请录入搜索条件，搜索后展示所查询的设备信息！</div>
  ]);
}
//设备名称
const equipmentShortName=()=>{
  insThis.voInfo.setItemSuffix('equipmentCode', () => {
    return (
      <DataTablePicker
        dataFormId="equip-credit_pick_equip_equip_List"
        params={{}}
        dataReady={equipListDataReady}
        contextPath="prod"
        selectionType={"single"}
        pageSize={10}
        title = '请选择设备'
        onOk={(e, row) => {
          isRequestBrand.value=true;
          if (row && row.medDeviceRegEndDate) {
            const date = dayjs(new Date()).add(30,'d');
            const medDeviceRegEndDate = new Date(row.medDeviceRegEndDate);
            if (medDeviceRegEndDate<date) {
              _this.$Message.error('设备已过期/30天内过期，请确认！');
            }
          }
          if(row){
            insThis.voInfo.setData({
              equipmentName :row.equipName,
              equipmentShortName :row.shortName,
              equipmentCode :row.equipCode,
              equipType :row.classifyLevelTwo,
              // specificationModel:row.equipModel,
              model:row.equipModel,
              deviceRegistrationNo:row.medDeviceRegCode,
              uniqueIdentifier:row.equipCode,
              priceLowerLimit:row.priceLowerLimit,
              priceUpperLimit:row.priceUpperLimit,
              isObtainAuthorization:row.isDealerAuthCert,
              producerId:row.manufacturerId,
              producerName:row.manufacturerName,
            });

            state.priceLowerLimit = row.priceLowerLimit;
            state.priceUpperLimit = row.priceUpperLimit;

            setChoosed();
            if(row.brandName){
              insThis.voInfo.setData({
                brandName :row.brandName,
                brandId :row.brandCode,
              });
              //选择库内设备后自动反显设备品牌，若设备已关联品牌，自动反显不可改，若是设备未关联品牌，该字段置空，可弹窗选择系统内其他品牌/手工直接录入品牌；
              insThis.voInfo.setItemSuffix('brandName',null);
              insThis.voInfo.setValueReadonly('brandName',true);
              if (row.manufacturerName) {
                insThis.voInfo.setItemSuffix('producerName',null);
                insThis.voInfo.setValueReadonly('producerName',true);
              } else {
                setProducerNameChoose();
              }
              insThis.voInfo.setValue('brandCanChange','N');
            }else{
              setBrandNameCanChoose();
              if (row.manufacturerName) {
                insThis.voInfo.setItemSuffix('producerName',null);
                insThis.voInfo.setValueReadonly('producerName',true);
              } else {
                setProducerNameChoose();
              }
              insThis.voInfo.setData({
                brandName :null,
                brandId :null,
              });
              insThis.voInfo.setValueReadonly('brandName',false);
              insThis.voInfo.setValue('brandCanChange','Y');
            }
            insThis.voInfo.setValue('unitPrice',null);
            insThis.voInfo.setValue('totalPrice',null);
          }
          isRequestBrand.value=false;
          brandNameChange();
        }}
      />
    );
  }); 
}

//交付时间填写方式
const deliveryTimeWayOnchange = () =>{
  let deliveryTimeWay = insThis.voInfo.getValue('deliveryTimeWay');
  if('date'==deliveryTimeWay){
    // （1）若交付时间填写方式=具体交货日期，“日期节点“可录入，必输，需限制大于等于当前日期；
    insThis.voInfo.setValueReadonly('dateNode',false);
    insThis.voInfo.setItemRequired('dateNode',true);
    insThis.voInfo.setItemVisible('dateNode',true);

    //交付方式 交付时间填写方式=具体交货日期，该字段只读，非必输；
    insThis.voInfo.setValueReadonly('deliveryWay',true);
    insThis.voInfo.setItemRequired('deliveryWay',false);
    insThis.voInfo.setItemVisible('deliveryWay',false);
    nextTick(() => {
      insThis.voInfo.setValue('deliveryWay',null);
    });
    //时间节点（天数） 若交付时间填写方式=具体交货日期，该字段只读，非必输；
    insThis.voInfo.setValueReadonly('timeNode',true);
    insThis.voInfo.setItemVisible('timeNode',true);
    insThis.voInfo.setItemRequired('timeNode',false);
    nextTick(() => {
      insThis.voInfo.setValue('timeNode',null);
    });
  }else if ('days'==deliveryTimeWay){
    //交付方式 若交付时间填写方式=付款后交货天数，该字段只读，非必输；
    insThis.voInfo.setItemRequired('dateNode',false);
    insThis.voInfo.setItemVisible('dateNode',false);
    insThis.voInfo.setValueReadonly('dateNode',true);
    nextTick(() => {
      insThis.voInfo.setValue('dateNode',null);
    });
    //若交付时间填写方式=付款后交货天数，该字段可录入，必输；
    insThis.voInfo.setValueReadonly('deliveryWay',false);
    insThis.voInfo.setItemRequired('deliveryWay',true);
    insThis.voInfo.setItemVisible('deliveryWay',true);
    //时间节点（天数） 若交付时间填写方式=付款后交货天数，该字段可录入，必输，限制大于等于当前日期；
    insThis.voInfo.setValueReadonly('timeNode',false);
    insThis.voInfo.setItemRequired('timeNode',true);
    insThis.voInfo.setItemVisible('timeNode',true);
  }else{
    insThis.voInfo.setItemRequired('dateNode',false);
    insThis.voInfo.setItemVisible('dateNode',false);
    insThis.voInfo.setValueReadonly('dateNode',true);
    
    insThis.voInfo.setValueReadonly('timeNode',true);
    insThis.voInfo.setItemRequired('timeNode',false);
    insThis.voInfo.setItemVisible('timeNode',false);

    insThis.voInfo.setValueReadonly('deliveryWay',true);
    insThis.voInfo.setItemRequired('deliveryWay',false);
    insThis.voInfo.setItemVisible('deliveryWay',false);
    nextTick(() => {
      insThis.voInfo.setValue('deliveryWay',null);
      insThis.voInfo.setValue('timeNode',null);
      insThis.voInfo.setValue('dateNode',null);
    });
  }
  
}

//设备卖方
const setEquipSellerChoose = ()=>{
  insThis.voInfo.setItemSuffix('equipSeller', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_Select_Producter"
        params={{}}
        selectionType={"single"}
        openAdSearch={true}
        contextPath="cust"
        pageSize={10}
        title = '请选择设备卖方'
        onOk={(e, row) => {
          
          if(row){
            insThis.voInfo.setData({
              equipSellerId:row.id,
              equipSeller:row.custName,
            });

          }
        }}
      />
    );
  });
}

//生产商
const setProducerNameChoose = ()=>{
  insThis.voInfo.setItemSuffix('producerName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_Select_Producter"
        params={{}}
        contextPath="cust"
        selectionType={"single"}
        pageSize={10}
        openAdSearch={true}
        title = '请选择生产商'
        onOk={(e, row) => {
          if(row){
            insThis.voInfo.setData({
              producerId:row.id,
              producerName:row.custName,
            });

          }
        }}
      />
    );
  });
}

//品牌
const setBrandNameCanChoose = ()=>{
  insThis.voInfo.setItemSuffix('brandName', () => {
    return (
      <DataTablePicker
        dataFormId="brand-credit_pick_BrandList"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        openAdSearch={true}
        contextPath="prod"
        title = '请选择品牌'
        onOk={(e, row) => {
          if(row){
            insThis.voInfo.setData({
              brandName :row.brandName,
              brandId :row.brandCode,
            });

          }
        }}
      />
    );
  });
}

const setChoosed = ()=>{
  insThis.voInfo.setValueReadonly('equipmentName',true);
  insThis.voInfo.setValueReadonly('equipmentShortName',true);
  insThis.voInfo.setValueReadonly('equipType',true);
  insThis.voInfo.setValueReadonly('specificationModel',true);
  insThis.voInfo.setValueReadonly('model',true);
  insThis.voInfo.setValueReadonly('deviceRegistrationNo',true);
}

const checkBeforeSave = ()=>{
  let unitPrice = insThis.voInfo.getValue('unitPrice');
  let buyUnitPrice = insThis.voInfo.getValue('buyUnitPrice');
  let equipmentCode = insThis.voInfo.getValue('equipmentCode');
  let limit = 100000;
  // if(!equipmentCode && state.showSupply){
  //   if((!Number.isNaN(unitPrice)&&unitPrice>limit)
  //   ||(!Number.isNaN(buyUnitPrice)&&buyUnitPrice>limit)
  //   ){
  //     _this.$Message.error('租赁物单价超10万，必须为设备库内的生效设备，请知悉！');
  //     return false
  //   }
  // }
  // //有效”状态的设备，报错提示“设备状态非有效，请更新设备库中该设备的状态！"
  return true
}
const saveLeaseInfo = (cb) => {

  insThis.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } 
    cb(err, values)
  })
}

const _renderLeaseInfo = () => {
  return (
      <DetailInfo
          dataFormId="credit-CopyLeaseSingle"
          dataReady={dataReady}
          formReady = {formReady}
          reading = {props.reading}
          params={{leaseId: insThis.leaseId}}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveLeaseInfo,
  checkBeforeSave
})
</script>
<style lang='less'>

</style>
