<template>
  <component :is='_renderLeaseInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo, Message, Notify, rest} from "@amix/components";
import {nextTick, onUnmounted} from "vue";

import numeral from "numeral";

const props = defineProps(["param", "reading"])
const _this  = getCurrentInstance().proxy
let insThis = {}
insThis.projManageId = props.param.projManageId
insThis.contractApplyId = props.param.contractApplyId
insThis.relationType = props.param.relationType
insThis.relationId = props.param.relationId
insThis.leaseId = props.param.leaseId
insThis.bizType = props.param.bizType
insThis.bizDirectionBig = props.param.bizDirectionBig
insThis.colShowHide = props.param.colShowHide
insThis.modifyType = props.param.modifyType

const state = reactive({
  readOnly: props.reading,
  showSupply: false,
  isDirect: null,
  bizDirectionBig: null,
  isEditableSpecialBiz: false,
  modify: true,
  taskDefKey: props.param?.taskDefKey,
  showAutoStorage:false,
  showInfo: false,
})
state.bizType = insThis.bizType
state.bizDirectionBig = insThis.bizDirectionBig

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
});

const refreshComm = () => {
  state.showSupply = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(state.bizType)
  state.isDirect = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(state.bizType)
  state.isEditableSpecialBiz = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE', 'BACK_OF_NEW_LEASE_MOV'].includes(state.bizType)
  state.showInfo = (state.bizType) && ['BACK_LEASE_MOV', 'BACK_LEASE_IMMOV'].includes(state.bizType);
  // state.showSupply = true
  // state.isDirect = false
}

const formReady = (voInfo) => {
  insThis.voInfo = voInfo
  refreshComm();

  insThis.voInfo.setItemDict('contractAcceptResult',()=> {
    const resultDict = insThis.voInfo.getDictItems('contractAcceptResult');
    return resultDict.filter((item => ['approved', 'overAMonth'].includes(item.code)));
  });

  // 纯回才展示设备成色字段
  if (state.showInfo) {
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

  // 商务经办岗，可修改审核结果
  if (!['ContractIssueFlow_05-1', 'ContractIssueFlow_05', 'ContractChangeFlow_05', 'ContractChangeFlow_05-1'].includes(state.taskDefKey)) {
    insThis.voInfo.setValueReadonly('contractAcceptResult', true);
  }
  else {
    insThis.voInfo.setValueReadonly('contractAcceptResult', false);
  }

  insThis.voInfo.setItemOnChange("isAutoStorage",(text)=>{
    if(text === 'Y'){
      //【是否设备自动入库】勾选时，系统对该入库设备生产商+型号或 医疗器械注册证号+型号的唯一性进行校验，若该唯一性已存在设备管理模块库中，则弹框实时提示（强控）
      const data = {
        manufacturerName: insThis.voInfo.getValue('producerName'),
        medDeviceRegCode: insThis.voInfo.getValue('deviceRegistrationNo'),
        equipModel: insThis.voInfo.getValue('model1')
      }
      //金融产品查设备品牌型号重复性
      rest.post('/equip/checkEquipSole',data,undefined,'prod')
          .then((res) => {
            if (res.code === '00000000') {
              const checkData = res.data;
              if(checkData === 'RegCode'){
                _this.$Message.error('该'+insThis.voInfo.getValue('equipmentName')+'医疗器械注册证号+型号已存在设备库中，不可勾选');
                insThis.voInfo.setValue("isAutoStorage",'N');
                return false;
              }
              if(checkData === 'Manufacturer'){
                _this.$Message.error('该'+insThis.voInfo.getValue('equipmentName')+'生产商+型号已存在设备库中，不可勾选');
                insThis.voInfo.setValue("isAutoStorage",'N');
                return false;
              }
            }
          }).catch((err) => {
            _this.$Message.error('校验设备型号唯一性出错！' + err.message);
            insThis.voInfo.setValue("isAutoStorage",'N');
            return false;
         })
    }
  });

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

  // 直租业务，多出【是否设备自动入库】字段，该字段为复选框，仅商务经办可见，若设备编号为空，则可编辑，否则不可编辑
  state.showAutoStorage = (state.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV'].includes(state.bizType) && state.taskDefKey === 'ContractIssueFlow_05'
  insThis.voInfo.setItemVisible('isAutoStorage', state.showAutoStorage);
  const equipmentCode = insThis.voInfo.getValue("equipmentCode");
  if(equipmentCode){
    insThis.voInfo.setValueReadonly('isAutoStorage', true);
  }
  insThis.voInfo.addValidate('amtDiscont', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || (parseFloat(value) >= 0 && parseFloat(value) <= 1)) {
        resolve({passed: true})
      } else {
        resolve({
          passed: false,
          message: '必须为( 0-1 )的数值'
        })

      }
    })
  });

  insThis.voInfo.addValidate('amtPositive', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || parseFloat(value) > 0) {
        resolve({passed: true})
      } else {
        resolve({
          passed: false,
          message: '必须为正数'
        })

      }
    })
  });

  insThis.voInfo.addValidate('beforeToday', (value, object) => {
    
    return new Promise((resolve, reject) => {
      let today = new Date();
      today.setHours(24, 0, 0, 0);
      if (value == null || (Date.parse(value)) < today.getTime()) {
        resolve({passed: true})
      } else {
        resolve({
          passed: false,
          message: '必须小于等于当前日期'
        })

      }
    })
  });

  insThis.voInfo.addValidate('afterToday', (value, object) => {
    
    return new Promise((resolve, reject) => {
      if(insThis.leaseId){
        resolve()
        return
      }
      let today = new Date();
      today.setHours(0, 0, 0, 0);
      if (value == null || (Date.parse(value)) >= today.getTime()) {
        resolve({passed: true})
      } else {
        resolve({
          passed: false,
          message: '必须大于等于当前日期'
        })

      }
    })
  });

  insThis.voInfo.addValidate('amtZeroAndPos', (value, object) => {
    return new Promise((resolve, reject) => {
      if (value == null || parseFloat(value) >= 0) {
        resolve({passed: true})
      } else {
        resolve({
          passed: false,
          message: '不能为负数'
        })
        
      }
    })
  });

  // 合同签约流程放开修改按钮，需要控制不能修改
  if (!props.reading) setEquipSellerChoose();

  insThis.voInfo.setItemOnChange('unitPrice', watchTotalPrice);
  insThis.voInfo.setItemOnChange('quantity', quantityOnchange);
  insThis.voInfo.setItemOnChange('buyUnitPrice', watchBuyTotalPrice);
  insThis.voInfo.setItemOnChange('deliveryTimeWay', deliveryTimeWayOnchange);
  insThis.voInfo.setItemOnChange('dateNode', deliveryTimeWatch);
  insThis.voInfo.setItemOnChange('deliveryWay', deliveryTimeWatch);
  insThis.voInfo.setItemOnChange('timeNode', deliveryTimeWatch);
  insThis.voInfo.setItemOnChange('discountFactor', watchDiscountFactor);
  insThis.voInfo.setItemOnChange('model1', (value)=>{
    insThis.voInfo.setValue('model',value)
  });
  valueShow();
  setRequired();

  insThis.voInfo.setItemOnChange('buyTime',(value)=>{
    buyTimeOnChangeEvent(value)
  });

  insThis.voInfo.setItemOnChange('equipCondition',(value)=>{
    buyTimeOnChangeEvent(value)
  })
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

const buyTimeOnChangeEvent = async(value) => {
  let buyTime = insThis.voInfo.getValue('buyTime');
  let equipCondition = insThis.voInfo.getValue('equipCondition');

  if(buyTime){
    try {
      const discountFactorRes = await _this.$rest.get(`/contractIssue/getDiscountFactor/${insThis.contractApplyId}/${equipCondition}/${buyTime}`, {}, {}, 'mid');
      insThis.voInfo.setValue('discountFactor', discountFactorRes.data);
    } catch (e) {
      _this.$message.error(e.message);
    }

  }
}

const isFirstCooperation = (custId) =>{
  _this.$rest.get(`/pre/projCredit/sup/findContractBySupId/${custId}`,{contextPath: 'pre'},undefined,"mid")
      .then((data) => {
        if (data && data.data) {
          insThis.voInfo.setValue('isFirstCooperation','N');
        } else {
          insThis.voInfo.setValue('isFirstCooperation','Y');
        }
      });
}

const valueShow = ()=>{
  let showSupply = state.showSupply;
  let columenShowHide = insThis.colShowHide;

  if(showSupply){
    columenShowHide.forEach(x=>insThis.voInfo.setItemVisible(x.c,(x.s)));
  }else{
    columenShowHide.forEach(x=>insThis.voInfo.setItemVisible(x.c,(!x.s)));
  }
  showDeviceReg();
}

const valueCanModify = ()=>{
  if(!['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE','BACK_OF_NEW_LEASE_MOV'].includes(state.bizType)){
    // 非直租，形回，新品回不对可改字段进行限制
    return
  }
  insThis.voInfo.getElements().map(item => {
    // 如果是自动入库字段、则不做处理、在其他逻辑中处理
    if (item.code === 'isAutoStorage') {
      return;
    }
    
    // 租赁物单价小于1w或大于1w
    if (insThis.modifyType === 1 || insThis.modifyType === 2) {
      insThis.voInfo.setValueReadonly(item.code, true);

      if((['equipmentName', 'equipType', 'unit', 'deviceRegistrationNo','brandName', 'equipmentSource','tradeType', 'producerName','deliveryTimeWay'
        , 'dateNode','deliveryWay', 'timeNode','deliveryTime', 'warrantyPeriod', 'isProvideLockService','equipmentDeliveryAddress','deviceSetAddress','remark'].includes(item.code)
         )||(insThis.modifyType === 2&&(['equipmentName', 'brandName', 'producerName'].includes(item.code)))){
        insThis.voInfo.setValueReadonly(item.code, false)
      }else{
        insThis.voInfo.setItemSuffix(item.code, null)
      }

    }
  })
}

const showDeviceReg = () => {
  // deviceRegistrationNo isObtainAuthorization 仅【业务方向大类为医疗普惠】且【业务类型为直租/形回】展示；
  const bizBig = (state.bizDirectionBig === '01')
  if (state.showSupply && bizBig) {
    insThis.voInfo.setItemVisible('deviceRegistrationNo', true);
    insThis.voInfo.setItemVisible('isObtainAuthorization', true);
  } else {
    insThis.voInfo.setItemVisible('deviceRegistrationNo', false);
    insThis.voInfo.setItemVisible('isObtainAuthorization', false);
  }
}

const showByEquipStatusAndUnitPrice = () =>{

  insThis.voInfo.setItemSuffix('equipmentCode', null)
  let showSupply = state.showSupply;
  let equipStatus = insThis.voInfo.getValue('equipStatus');
  //直租/形回
  if (showSupply){
    let unitPrice = insThis.voInfo.getValue('unitPrice');
    //已入库
    if (equipStatus === 'Effective'){
      insThis.voInfo.setItemNotes('equipmentCode', () => {
        return <Button onClick={() => refreshNewEquip()}>刷新</Button>;
      }, true);
      insThis.voInfo.setItemSuffix('brandName', null)
      insThis.voInfo.setItemSuffix('producerName', null)

      insThis.voInfo.setValueReadonly('equipmentName', true)
      insThis.voInfo.setValueReadonly('equipType', true)
      insThis.voInfo.setValueReadonly('model1', false)
      insThis.voInfo.setValueReadonly('quantity', false)
      insThis.voInfo.setValueReadonly('unitPrice', false)
      insThis.voInfo.setValueReadonly('unit', false)
      insThis.voInfo.setValueReadonly('brandName', true)
      insThis.voInfo.setValueReadonly('brandId', true)
      insThis.voInfo.setValueReadonly('equipmentSource', false)
      insThis.voInfo.setValueReadonly('tradeType', false)
      insThis.voInfo.setValueReadonly('producerName', true)
      insThis.voInfo.setValueReadonly('deliveryTime', false)
      insThis.voInfo.setValueReadonly('deviceRegistrationNo', false)

    }
    else {
      // 未入库
      insThis.voInfo.setItemSuffix('producerName', null)

      insThis.voInfo.setValueReadonly('equipType', false)
      insThis.voInfo.setValueReadonly('quantity', false)
      insThis.voInfo.setValueReadonly('unitPrice', false)
      insThis.voInfo.setValueReadonly('unit', false)
      insThis.voInfo.setValueReadonly('brandId', true)
      insThis.voInfo.setValueReadonly('equipmentSource', false)
      insThis.voInfo.setValueReadonly('tradeType', false)
      insThis.voInfo.setValueReadonly('deliveryTime', false)
      // 单价大于等于1w
      if (unitPrice >= 10000){
        if (state.taskDefKey === 'ContractIssueFlow_01' || state.taskDefKey === 'ContractChangeFlow_01' ) {
          insThis.voInfo.setValueReadonly('producerName', true)
          insThis.voInfo.setValueReadonly('equipmentName', true)
          insThis.voInfo.setValueReadonly('brandName', true)
          insThis.voInfo.setItemSuffix('brandName', null)
          insThis.voInfo.setValueReadonly('model1', true)

        }
        if (state.taskDefKey === 'ContractIssueFlow_05' || state.taskDefKey === 'ContractChangeFlow_05' ) {
          insThis.voInfo.setValueReadonly('equipmentName', false)
          insThis.voInfo.setValueReadonly('producerName', false)
          insThis.voInfo.setValueReadonly('brandName', false)
          insThis.voInfo.setValueReadonly('model1', false)

        }
      }else {
        insThis.voInfo.setValueReadonly('equipmentName', false)
        insThis.voInfo.setValueReadonly('producerName', false)
        insThis.voInfo.setValueReadonly('brandName', false)
        insThis.voInfo.setValueReadonly('model1', false)


      }
    }

  }else {
    // 纯回 新品回
    let buyUnitPrice = insThis.voInfo.getValue('buyUnitPrice');
    // 已入库
    if (equipStatus === 'Effective'){
      insThis.voInfo.setItemNotes('equipmentCode', () => {
        return <Button onClick={() => refreshNewEquip()}>刷新</Button>;
      }, true);
      insThis.voInfo.setItemSuffix('brandName', null)
      insThis.voInfo.setItemSuffix('producerName', null)

      insThis.voInfo.setValueReadonly('equipmentName', true)
      insThis.voInfo.setValueReadonly('equipType', true)
      insThis.voInfo.setValueReadonly('quantity', false)
      insThis.voInfo.setValueReadonly('model', false)
      insThis.voInfo.setValueReadonly('buyUnitPrice', false)
      insThis.voInfo.setValueReadonly('unit', false)
      insThis.voInfo.setValueReadonly('brandId', true)
      insThis.voInfo.setValueReadonly('tradeType', false)
      insThis.voInfo.setValueReadonly('producerName', true)
      insThis.voInfo.setValueReadonly('deliveryTime', false)
      insThis.voInfo.setValueReadonly('brandName', true)

    }
    else {
      // 未入库
      insThis.voInfo.setItemSuffix('producerName', null)
      insThis.voInfo.setValueReadonly('equipType', false)
      insThis.voInfo.setValueReadonly('quantity', false)
      insThis.voInfo.setValueReadonly('buyUnitPrice', false)
      insThis.voInfo.setValueReadonly('unit', false)
      insThis.voInfo.setValueReadonly('brandId', true)
      insThis.voInfo.setValueReadonly('tradeType', false)
      insThis.voInfo.setValueReadonly('producerName', true)
      insThis.voInfo.setValueReadonly('deliveryTime', false)
      // 单价大于等于1w
      if (buyUnitPrice >= 10000){
        if (state.taskDefKey === 'ContractIssueFlow_01' || state.taskDefKey === 'ContractChangeFlow_01' ) {
          insThis.voInfo.setValueReadonly('producerName', false)
          insThis.voInfo.setValueReadonly('equipmentName', true)
          insThis.voInfo.setValueReadonly('brandName', true)
          insThis.voInfo.setItemSuffix('brandName', null)
          insThis.voInfo.setValueReadonly('model', true)


        }
        if (state.taskDefKey === 'ContractIssueFlow_05' || state.taskDefKey === 'ContractChangeFlow_05' ) {
          insThis.voInfo.setValueReadonly('producerName', true)
          insThis.voInfo.setValueReadonly('brandName', false)
          insThis.voInfo.setValueReadonly('model', false)

        }

      }else {
        insThis.voInfo.setValueReadonly('equipmentName', false)
        insThis.voInfo.setValueReadonly('brandName', false)
        insThis.voInfo.setValueReadonly('model', false)

      }
    }
  }
}

const initHighLight = () => {
  let id = insThis.voInfo.getValue("id")
  const info = insThis.voInfo.getData()
  insThis.voInfo.invoke('queryHighLight', {equipId: id}).then((data) => {
    if (data) {
      Object.keys(data).filter(k => ['equipmentName', 'equipmentShortName', 'equipType', 'model', 'brandName', 'producerName','brandEquipRating'].contains(k))
          .forEach(item => {
            if ((!isEmpty(info[item]) && !isEmpty(data[item]) && info[item].replace(' ','') !== data[item].replace(' ','')) || (isEmpty(info[item]) && !isEmpty(data[item])) || (!isEmpty(info[item]) && isEmpty(data[item]))) {
              insThis.voInfo.setItemClass(item, 'ro-item-warn')
              if (item === 'model') {
                insThis.voInfo.setItemClass('model1', 'ro-item-warn')
              }
            } else {
              insThis.voInfo.setItemClass(item, '')
            }
          })
    }
  }).catch(e => {
    _this.$Message.error(e.message)
  })
}

function isEmpty(str){
  return !str || str.length === 0;
}

const refreshNewEquip = () =>{
  let equipmentCode = insThis.voInfo.getValue("equipmentCode")
  insThis.voInfo.invoke('refreshNewEquip', {equipmentCode:equipmentCode}).then((data) => {
    if (data){
      insThis.voInfo.setValue('equipmentName', data.equipName)
      insThis.voInfo.setValue('equipmentShortName', data.shortName)
      insThis.voInfo.setValue('equipType', data.classifyLevelTwo)
      insThis.voInfo.setValue('model1', data.brandModel)
      insThis.voInfo.setValue('model', data.brandModel)
      insThis.voInfo.setValue('brandName', data.brandName)
      insThis.voInfo.setValue('producerId', data.manufacturerId)
      insThis.voInfo.setValue('producerName', data.manufacturerName)
      brandNameChange();
      initHighLight();
    }
  }).catch(e => {
    _this.$Message.error(e.message)
  })
}

const setRequired = () => {
  let showSupply = state.showSupply;
  let isDirect = state.isDirect
  let bizBig = (state.bizDirectionBig == '01')
  insThis.voInfo.setItemRequired('deliveryTimeWay', false);
  if(showSupply){
    if(isDirect){
      //交付时间填写方式  质量保证期（月） 直租时，该字段必填； 贸易类型
      insThis.voInfo.setItemRequired('deliveryTimeWay',true);
      insThis.voInfo.setItemRequired('tradeType',true);
      insThis.voInfo.setItemRequired('warrantyPeriod',true);
      insThis.voInfo.setItemRequired('isProvideLongService',true);
      insThis.voInfo.setItemRequired('isProvideLockService',true);
      insThis.voInfo.setItemRequired('model1',true);
      insThis.voInfo.setItemRequired('unitPrice',true);
      insThis.voInfo.setItemRequired('tradeType',true);
      insThis.voInfo.setItemRequired('supplierName',true);
      insThis.voInfo.setItemRequired('producerName',true);
      insThis.voInfo.setItemRequired('equipmentDeliveryAddress',true);
      insThis.voInfo.setItemRequired('deviceSetAddress',true);
    }

  }else{
    insThis.voInfo.setItemRequired('model',true);
    insThis.voInfo.setItemRequired('buyUnitPrice',true);
    insThis.voInfo.setItemRequired('equipSeller',true);
    insThis.voInfo.setItemRequired('invoiceNo',true);
    insThis.voInfo.setItemRequired('buyTime',true);
    insThis.voInfo.setItemRequired('discountFactor',true);
    insThis.voInfo.setItemVisible('deliveryTimeWay',false);

  }
}

//数量
const quantityOnchange = () => {
  watchTotalPrice();
  watchBuyTotalPrice();
}

//折扣系数
const watchDiscountFactor = () => {
  //折扣系数
  let discountFactor = insThis.voInfo.getValue('discountFactor');
  //购买单价（元）
  let buyUnitPrice = insThis.voInfo.getValue('buyUnitPrice');
  //数量
  let quantity = insThis.voInfo.getValue('quantity');
  if (discountFactor && quantity && buyUnitPrice) {
    // discountedUnitPrice 折后单价 
    let discountedUnitPrice = numeral(buyUnitPrice).multiply(discountFactor).value();
    insThis.voInfo.setValue('discountedUnitPrice', discountedUnitPrice);
    //discountedTotlePrice 折后总价
    let discountedTotlePrice = numeral(buyUnitPrice).multiply(discountFactor).multiply(quantity).value();
    insThis.voInfo.setValue('discountedTotlePrice', discountedTotlePrice);

  } else {
    insThis.voInfo.setValue('discountedUnitPrice', null);
    insThis.voInfo.setValue('discountedTotlePrice', null);
  }

}

//单价（RMB）
const watchTotalPrice = () => {
  let quantity = insThis.voInfo.getValue('quantity');
  let unitPrice = insThis.voInfo.getValue('unitPrice');
  if (unitPrice && quantity) {
    let totalPrice = numeral(unitPrice).multiply(quantity).value();
    insThis.voInfo.setValue('totalPrice', totalPrice);
  } else {
    insThis.voInfo.setValue('totalPrice', null);
  }
  let priceUpperLimit = insThis.voInfo.getValue('priceUpperLimit') ? insThis.voInfo.getValue('priceUpperLimit') : 0;
  let priceLowerLimit = insThis.voInfo.getValue('priceLowerLimit') ? insThis.voInfo.getValue('priceLowerLimit') : 0;

  if (unitPrice >= 0 && priceLowerLimit >= 0) {
    if (unitPrice < priceLowerLimit) {
      insThis.voInfo.setValue('isExceedPriceLimit', 'low');
    } else if (unitPrice > priceUpperLimit) {
      insThis.voInfo.setValue('isExceedPriceLimit', 'upper');
    } else {
      insThis.voInfo.setValue('isExceedPriceLimit', 'none');
    }
  } else {
    insThis.voInfo.setValue('isExceedPriceLimit', null);
  }
}

// 购买单价（元）
const watchBuyTotalPrice = () => {
  let quantity = insThis.voInfo.getValue('quantity');
  let buyUnitPrice = insThis.voInfo.getValue('buyUnitPrice');
  if (buyUnitPrice && quantity) {
    let buyTotalPrice = numeral(buyUnitPrice).multiply(quantity).value();
    insThis.voInfo.setValue('buyTotalPrice', buyTotalPrice);
  } else {
    insThis.voInfo.setValue(null);
  }
  watchDiscountFactor();
}

const dataReady = (voInfo) => {
  insThis.voInfo = voInfo
  if (!insThis.voInfo.getValue('relationType')) {
    insThis.voInfo.setValue('relationType', insThis.relationType)
    insThis.voInfo.setValue('relationId', insThis.relationId)
  }

  // 合同签约流程放开修改按钮，需要控制不能修改
  if (!props.reading) {
    equipmentShortName();
  }

  // 有唯一识别码，设置字段只读
  const uniqueIdentifier = insThis.voInfo.getValue('uniqueIdentifier');
  if (uniqueIdentifier) {
    setChoosed();
  }

  // 合同签约流程放开修改按钮，需要控制不能修改
  if (!props.reading) {
    setBrandNameCanChoose();
    setProducerNameChoose();
  }

  deliveryTimeWayOnchange();
  deliveryTimeWatch();
  if (!insThis.leaseId) {
    insThis.voInfo.setValue('supplierName', insThis.supCustName);
    insThis.voInfo.setValue('supplierId', insThis.supCustId);
    isFirstCooperation(insThis.supCustId);

    insThis.voInfo.setValueReadonly('quantity', false)
    insThis.voInfo.setValueReadonly('unitPrice', false)
    insThis.voInfo.setValueReadonly('buyUnitPrice', false)

  } else {
    showByEquipStatusAndUnitPrice()
  }

  const leaseReviewInfoId = insThis.voInfo.getValue('leaseReviewInfoId');
  if (leaseReviewInfoId) {
    insThis.voInfo.setValueReadonly('quantity', true);

    insThis.voInfo.setItemVisible('contractAcceptResult', true);
  }
  else {
    insThis.voInfo.setValueReadonly('quantity', false);

    insThis.voInfo.setItemVisible('contractAcceptResult', false);

  }

  initEquipmentDeliveryAddress()
  initHighLight()
  insThis.voInfo.setItemOnChange('brandName',brandNameChange);
  insThis.voInfo.setItemOnChange('equipType',brandNameChange);

  // 合同签约流程放开修改按钮，修改两个字段
  const {taskDefKey,finishTime} = props?.param;
  if((taskDefKey==="ContractSignFlow_01" || taskDefKey==="ContractSignFlow_03" || taskDefKey==="ContractSignFlow_06") && !finishTime) {
    insThis.voInfo.setItemTemplate('invoiceNo',(text)=>{
      return <div style={{width:'100%'}}> <Text style={{width:'100%'}} value={text} onChange={value=>insThis.voInfo.setValue('invoiceNo',value)}/></div>
    })
    insThis.voInfo.setItemTemplate('serialNumber',(text)=>{
      return <div style={{width:'100%'}}> <Text style={{width:'100%'}} value={text} onChange={value=>insThis.voInfo.setValue('serialNumber',value)}/></div>
    })
  }
}


const initEquipmentDeliveryAddress = () =>{
  _this.$rest.get(`/pre/projCredit/cust/findCutomerInfoByCustId/${props.param.lesseeId}`,{},undefined,"pre")
      .then((data) => {
        if (data && data.data && data.data.bizAddressDetail) {
          insThis.voInfo.setValue('equipmentDeliveryAddress',JSON.parse(data.data.bizAddressDetail).nameAddress+JSON.parse(data.data.bizAddressDetail).detailAddress);
          insThis.voInfo.setValue('deviceSetAddress',JSON.parse(data.data.bizAddressDetail).nameAddress+JSON.parse(data.data.bizAddressDetail).detailAddress);
        }
      });
}

//交付时间
const deliveryTimeWatch = () => {
  let deliveryTimeWay = insThis.voInfo.getValue('deliveryTimeWay');
  let dateNode = insThis.voInfo.getValue('dateNode');
  let deliveryWay = insThis.voInfo.getValue('deliveryWay');
  let timeNode = insThis.voInfo.getValue('timeNode');
  insThis.voInfo.setValue('deliveryTime', null);

  if (deliveryTimeWay) {
    if ('date' == deliveryTimeWay) {
      // 录入【交付方式、时间节点】后，自动反显，格式“交付时间+前”，例：日期节点=2024-2-8，交付时间= “ 2024年2月8日前”；
      if (dateNode) {
        let day = new Date(Date.parse(dateNode));
        let content = day.getFullYear() + '年' + (day.getMonth() + 1) + '月' + day.getDate() + '日前'
        insThis.voInfo.setValue('deliveryTime', content);
      }
    } else {
      //录入【交付方式、时间节点】后，自动反显，格式“买方支付【交付方式】设备购买价款后【时间节点】日内”；
      // 例：交付方式=全部、时间节点=3，则交付时间=买方支付【全部】设备购买价款后【3】日内”；
      if (deliveryWay && timeNode) {
        let dict = insThis.voInfo.getDictItems('deliveryWay')
        let deliveryWayName = dict.find(x => x.code == deliveryWay).name
        let content = '买方支付' + '【' + deliveryWayName + '】' + '设备购买价款后【' + timeNode + '】' + '日内';
        insThis.voInfo.setValue('deliveryTime', content);
      }
    }

  }

}
const equipListDataReady = (volist)=>{
  volist.addTemplate([
    <div style="font-weight: bold; color:red;margin-right: 20px;">请录入搜索条件，搜索后展示所查询的设备信息！</div>
  ]);
}
//设备名称
const equipmentShortName = () => {
  insThis.voInfo.setItemSuffix('equipmentCode', () => {
    return (
      <DataTablePicker
        dataFormId="equip-credit_pick_equip_equip_List"
        params={{}}
        formReady={equipListDataReady}
        contextPath="prod"
        selectionType={"single"}
        pageSize={10}
        title='请选择设备'
        onOk={(e, row) => {
          if (row) {
            insThis.voInfo.setData({
              equipmentName: row.equipName,
              equipmentShortName: row.shortName,
              equipmentCode: row.equipCode,
              equipType: row.classifyLevelTwo,
              model1: row.equipModel,
              model: row.equipModel,
              deviceRegistrationNo: row.medDeviceRegCode,
              uniqueIdentifier: row.equipCode,
              priceLowerLimit: row.priceLowerLimit,
              priceUpperLimit: row.priceUpperLimit,
              isObtainAuthorization: row.isDealerAuthCert,
              producerId: row.manufacturerId,
              producerName: row.manufacturerName,
            });

            state.priceLowerLimit = row.priceLowerLimit;
            state.priceUpperLimit = row.priceUpperLimit;

            setChoosed();
            if (row.brandName) {
              insThis.voInfo.setData({
                brandName: row.brandName,
                brandId: row.brandCode,
              });
              //选择库内设备后自动反显设备品牌，若设备已关联品牌，自动反显不可改，若是设备未关联品牌，该字段置空，可弹窗选择系统内其他品牌/手工直接录入品牌；
              insThis.voInfo.setItemSuffix('brandName', null);
              insThis.voInfo.setValueReadonly('brandName', true);
              insThis.voInfo.setItemSuffix('producerName', null);
              insThis.voInfo.setValueReadonly('producerName', true);
            }
            else {
              setBrandNameCanChoose();
              setProducerNameChoose();
              insThis.voInfo.setValueReadonly('brandName', false);
              insThis.voInfo.setValueReadonly('producerName', false);
            }
            insThis.voInfo.setValue('unitPrice', null);
            insThis.voInfo.setValue('totalPrice', null);
          }
        }}
      />
    );
  });
}

//交付时间填写方式
const deliveryTimeWayOnchange = () => {
  let deliveryTimeWay = insThis.voInfo.getValue('deliveryTimeWay');
  if ('date' == deliveryTimeWay) {
    // （1）若交付时间填写方式=具体交货日期，“日期节点“可录入，必输，需限制大于等于当前日期；
    insThis.voInfo.setValueReadonly('dateNode', false);
    insThis.voInfo.setItemRequired('dateNode', true);
    insThis.voInfo.setItemVisible('dateNode', true);

    //交付方式 交付时间填写方式=具体交货日期，该字段只读，非必输；
    insThis.voInfo.setValueReadonly('deliveryWay', true);
    insThis.voInfo.setItemRequired('deliveryWay', false);
    insThis.voInfo.setItemVisible('deliveryWay', false);
    nextTick(() => {
      insThis.voInfo.setValue('deliveryWay', null);
    });
    //时间节点（天数） 若交付时间填写方式=具体交货日期，该字段只读，非必输；
    insThis.voInfo.setValueReadonly('timeNode', true);
    insThis.voInfo.setItemVisible('timeNode', true);
    insThis.voInfo.setItemRequired('timeNode', false);
    nextTick(() => {
      insThis.voInfo.setValue('timeNode', null);
    });
  } else if ('days' == deliveryTimeWay) {
    //交付方式 若交付时间填写方式=付款后交货天数，该字段只读，非必输；
    insThis.voInfo.setItemRequired('dateNode', false);
    insThis.voInfo.setItemVisible('dateNode', false);
    insThis.voInfo.setValueReadonly('dateNode', true);
    nextTick(() => {
      insThis.voInfo.setValue('dateNode', null);
    });
    //若交付时间填写方式=付款后交货天数，该字段可录入，必输；
    insThis.voInfo.setValueReadonly('deliveryWay', false);
    insThis.voInfo.setItemRequired('deliveryWay', true);
    insThis.voInfo.setItemVisible('deliveryWay', true);
    //时间节点（天数） 若交付时间填写方式=付款后交货天数，该字段可录入，必输，限制大于等于当前日期；
    insThis.voInfo.setValueReadonly('timeNode', false);
    insThis.voInfo.setItemRequired('timeNode', true);
    insThis.voInfo.setItemVisible('timeNode', true);
  } else {
    insThis.voInfo.setItemRequired('dateNode', false);
    insThis.voInfo.setItemVisible('dateNode', false);
    insThis.voInfo.setValueReadonly('dateNode', true);

    insThis.voInfo.setValueReadonly('timeNode', true);
    insThis.voInfo.setItemRequired('timeNode', false);
    insThis.voInfo.setItemVisible('timeNode', false);

    insThis.voInfo.setValueReadonly('deliveryWay', true);
    insThis.voInfo.setItemRequired('deliveryWay', false);
    insThis.voInfo.setItemVisible('deliveryWay', false);
    nextTick(() => {
      insThis.voInfo.setValue('deliveryWay', null);
      insThis.voInfo.setValue('timeNode', null);
      insThis.voInfo.setValue('dateNode', null);
    });
  }

}

//设备卖方
const setEquipSellerChoose = () => {
  insThis.voInfo.setItemSuffix('equipSeller', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_Select_Producter"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        title='请选择设备卖方'
        contextPath={"cust"}
        onOk={(e, row) => {
          if (row) {
            insThis.voInfo.setData({
              equipSellerId: row.id,
              equipSeller: row.custName,
            });
            insThis.voInfo.setValueReadonly('equipSeller',true)
          }
        }}
      />
    );
  });
  insThis.voInfo.setItemText('equipSeller',()=>{
    return (<div style={{display:'flex'}}><Button onClick={clear} type={'thirdly'}>{'清除'}</Button> </div>)
  })

}

const clear =() =>{
  insThis.voInfo.setData({
    equipSeller: null,
  });
  insThis.voInfo.setValueReadonly('equipSeller',false)
}

//生产商
const setProducerNameChoose = () => {
  insThis.voInfo.setItemSuffix('producerName', () => {
    return (
      <DataTablePicker
        dataFormId="cust-custAll_Picker_Select_Producter"
        params={{}}
        selectionType={"single"}
        pageSize={10}
        title='请选择生产商'
        contextPath={"cust"}
        onOk={(e, row) => {
          if (row) {
            insThis.voInfo.setData({
              producerId: row.id,
              producerName: row.custName,
            });

          }
        }}
      />
    );
  });
}

// 品牌
const setBrandNameCanChoose = ()=>{
  // insThis.voInfo.getValue('');
  insThis.voInfo.setItemSuffix('brandName', () => {
    return (
      <DataTablePicker
        dataFormId="brand-credit_pick_BrandList"
        params={{}}
        selectionType={"single"}
        pageSize={10}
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

const setChoosed = () => {
  insThis.voInfo.setValueReadonly('equipmentName', true);
  insThis.voInfo.setValueReadonly('equipmentShortName', true);
  insThis.voInfo.setValueReadonly('equipType', true);
  insThis.voInfo.setValueReadonly('model1', true);
  insThis.voInfo.setValueReadonly('model', true);
  insThis.voInfo.setValueReadonly('deviceRegistrationNo', true);
}

//通过名称获取设备编号和评级结果
const brandNameChange = () =>{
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
              insThis.voInfo.setValue('brandEquipRating', res?.data);
              initHighLight();
            }
          });
        }else{
          insThis.voInfo.setValue('brandEquipRating', '');
        }
      }

    });
  }
}


const checkBeforeSave = () => {
  // let unitPrice = insThis.voInfo.getValue('unitPrice');
  // let buyUnitPrice = insThis.voInfo.getValue('buyUnitPrice');
  // let uniqueIdentifier = insThis.voInfo.getValue('uniqueIdentifier');
  // let limit = 100000;
  // if (!uniqueIdentifier &&state.showSupply) {
  //   if ((!Number.isNaN(unitPrice) && unitPrice > limit)
  //     || (!Number.isNaN(buyUnitPrice) && buyUnitPrice > limit)
  //   ) {
  //     _this.$Message.error('非库内设备，单价10万以上租赁物需先入库！');
  //     return false
  //   }
  // }
  //有效”状态的设备，报错提示“设备状态非有效，请更新设备库中该设备的状态！"
  return true
}
const saveLeaseInfo = (cb, extData) => {

  insThis.voInfo.saveData((err, values) => {
    if (err) {
      console.error(err)
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    }
    cb(err, values)
  }, extData)
}

const getData = ()=>{
  return insThis.voInfo.getData()
}

const _renderLeaseInfo = () => {
  return (
      <DetailInfo
          dataFormId='contractissue-LeaseSingle'
          formReady={formReady}
          dataReady={dataReady}
          contextPath="mid"
          reading={props.reading}
          params={{equipId: insThis.leaseId, contractApplyId: insThis.contractApplyId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveLeaseInfo,
  checkBeforeSave,
  getData,
})
</script>
<style lang='less'></style>