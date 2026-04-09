<template>
  <component :is='_renderLeaseInfo'></component>
</template>

<script lang="jsx" setup>
import {DatePicker, DetailInfo} from "@amix/components";
import {onUnmounted, nextTick} from "vue";// 引入

import numeral from "numeral";
import dayjs from "dayjs";

const props = defineProps(["param","reading"])
let _this  = getCurrentInstance().proxy;

let insThis = {};

insThis.lesseeId  = props.param.lesseeId
insThis.bizDirectionBig  = props.param.bizDirectionBig
insThis.taskCreateTime  = props.param.taskCreateTime

const state = reactive({
    readOnly:props.reading,
    bizDirectionBig:props.param.bizDirectionBig,
    equipId: props.param.equipId
})

const isRequestBrand=ref(false);

onUnmounted(()=> {
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
});

// 设置不可选的日期
const disabledDate = (current) => {
  let taskCreateTime = insThis.taskCreateTime;
  const createTime = dayjs(taskCreateTime).startOf('day');
  // 禁用大于创建日期的日期（与 beforeToday 验证器逻辑一致）
  return current.startOf('day').isAfter(createTime);
  // return current &&current>dayjs().endOf('day')
}
const formReady = (voInfo) =>{
  insThis.voInfo = voInfo;
  insThis.voInfo.setValue('applyId',props.param.applyId);
  insThis.voInfo.setItemTemplate('buyTime',(text)=>{
    return <DatePicker disabledDate = {disabledDate}/>

  })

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
      if (value==null||(Date.parse(value) ) < (Date.parse(insThis.taskCreateTime) )) {
        resolve({passed:true})
      }else{
        resolve({
          passed: false,
          message: '必须小于等于流程创建时间'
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

  setEquipSellerChoose();

  // insThis.voInfo.setItemOnChange('unitPrice',watchTotalPrice);
  insThis.voInfo.setItemOnChange('quantity',quantityOnchange);
  insThis.voInfo.setItemOnChange('buyUnitPrice',watchBuyTotalPrice);



  insThis.voInfo.setItemOnChange('discountFactor',watchDiscountFactor);
  insThis.voInfo.setItemOnChange('brandName',brandNameChange);
  insThis.voInfo.setItemOnChange('equipType',brandNameChange);


  insThis.voInfo.setItemOnChange('buyTime',()=>{
    buyTimeOnChangeEvent()
  });

  insThis.voInfo.setItemOnChange('equipCondition', () => {
    buyTimeOnChangeEvent()
  });


}

const buyTimeOnChangeEvent = async() => {

  const equipCondition = insThis.voInfo.getValue('equipCondition');
  const buyTime = insThis.voInfo.getValue('buyTime');

  // 转为 yyyy-MM-dd 格式
  const createdTime = dayjs(insThis.taskCreateTime).format('YYYY-MM-DD');
  // 纯回才需要计算折扣系数
  if (buyTime) {
    try {
      const discountFactorRes = await _this.$rest.post(`/leasereview/calBackLeaseDiscountFactor`, {
        startDate: buyTime,
        endDate: createdTime,
        bizDirectionBig: state.bizDirectionBig,
        equipCondition
      }, {}, 'prod');
      insThis.voInfo.setValue('discountFactor', discountFactorRes.data);
    } catch (e) {
      _this.$message.error(e.message);
    }

  }
}

//数量
const quantityOnchange = ()=>{
  // watchTotalPrice();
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


//通过名称获取设备编号和评级结果
const brandNameChange = () =>{
  if (isRequestBrand && isRequestBrand.value === true) return
  let brandName =  insThis.voInfo.getValue('brandName');
  let equipType =  insThis.voInfo.getValue('equipType');
  if(brandName){
    _this.$rest.get(`/brand/getBrandByName/${brandName}`, {}, {}, 'prod').then(res => {
      if (res && res.code === '00000000') {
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

  if(insThis.bizDirectionBig === '02'){
    insThis.voInfo.setItemRequired('equipCondition',true);
  }else {
    insThis.voInfo.setItemRequired('equipCondition',false);
  }

  equipmentShortName();

  let equipmentCode = insThis.voInfo.getValue('equipmentCode');
  let equipStatus = insThis.voInfo.getValue('equipStatus');
  if(equipmentCode){
    insThis.voInfo.setValueReadonly('equipmentName',true);
    insThis.voInfo.setValueReadonly('equipType',true);
    insThis.voInfo.setValueReadonly('model',true);
  }

  if (equipStatus === 'Effective'){
    insThis.voInfo.setItemSuffix('brandName',null);
    insThis.voInfo.setValueReadonly('brandName',true);
  }else {
    setBrandNameCanChoose();
  }
  if(!state.equipId && insThis.lesseeId){
    initEquipmentDeliveryAddress()
  }
}


const initEquipmentDeliveryAddress = () =>{
  _this.$rest.get(`/pre/projCredit/cust/findCutomerInfoByCustId/${props.param.lesseeId}`,{},undefined,"pre")
      .then((data) => {
        if (data && data.data && data.data.bizAddressDetail) {
          let nameAddress = JSON.parse(data.data.bizAddressDetail).nameAddress;
          if (JSON.parse(data.data.bizAddressDetail).detailAddress == undefined) {
          } else {
            nameAddress +=JSON.parse(data.data.bizAddressDetail).detailAddress
          }
          // insThis.voInfo.setValue('equipmentDeliveryAddress',nameAddress+'（'+data.data.custName+'）');
          insThis.voInfo.setValue('deviceSetAddress',nameAddress+'（'+data.data.custName+'）');
        }
      });
}

const equipListFormReady = (volist)=>{
  volist.addTemplate([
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
        formReady={equipListFormReady}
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
              // deviceRegistrationNo:row.medDeviceRegCode,
              // uniqueIdentifier:row.equipCode,
              // priceLowerLimit:row.priceLowerLimit,
              // priceUpperLimit:row.priceUpperLimit,
              // isObtainAuthorization:row.isDealerAuthCert,
              // producerId:row.manufacturerId,
              // producerName:row.manufacturerName,
            });
            insThis.voInfo.setValueReadonly('equipmentName',true);
            insThis.voInfo.setValueReadonly('equipType',true);
            insThis.voInfo.setValueReadonly('model',true);

            if(row.brandName){
              insThis.voInfo.setData({
                brandName :row.brandName,
                brandId :row.brandCode,
              });
              //选择库内设备后自动反显设备品牌，若设备已关联品牌，自动反显不可改，若是设备未关联品牌，该字段置空，可弹窗选择系统内其他品牌/手工直接录入品牌；
              insThis.voInfo.setItemSuffix('brandName',null);
              insThis.voInfo.setValueReadonly('brandName',true);
              // insThis.voInfo.setValue('brandCanChange','N');
            }else{
              insThis.voInfo.setData({
                brandName :null,
                brandId :null,
              });
              setBrandNameCanChoose();
              insThis.voInfo.setValueReadonly('brandName',false);
              // insThis.voInfo.setValue('brandCanChange','Y');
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
          dataFormId="backleaser-BackLeaseSingle"
          dataReady={dataReady}
          formReady = {formReady}
          reading = {props.reading}
          contextPath={'prod'}
          params={{equipId: props.param.equipId}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveLeaseInfo,
})
</script>
<style lang='less'>

</style>
