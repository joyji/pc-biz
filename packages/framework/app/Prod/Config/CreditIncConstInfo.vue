<template>
  <component :is='_renderCreditIncConstInfo'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"

import {nextTick} from 'vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  id: String,
  refresh: Function,
  readOnly:Boolean
})

_this.roId = props.id

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('id', _this.roId)
}

const formReady = (voInfo) => {
  //const user = cache.getUser();
  _this.voInfo = voInfo;
  _this.voInfo.setItemSuffix('brandCreditIncCust', () => {
    return (
      <DataTablePicker
        //selectionType="multiple"
        contextPath={'cust'}
        dataFormId="cust-ProdBrandCreditEntChooseList"
        params={{productId: props.id }}
        pageSize={10}
        title = '请选择品牌方增信主体'
        onOk={(e, row) => {
          row && _this.voInfo.setData({
            brandCreditIncCust: row.custName,
            brandCreditIncCustIds: row.id,
            id:row.id
          });
        }}
      />
    );
  }); 
  // 卖方增信change事件
  _this.voInfo.setItemOnChange('sellerCreditInc', value => sellerCreditIncChangeEvent());
  // 品牌方增信change事件
  _this.voInfo.setItemOnChange('brandCreditInc', value => brandCreditIncChangeEvent());
  // 页面初始化
  sellerCreditIncChangeEvent();
  brandCreditIncChangeEvent();

  _this.voInfo.setItemTemplate('guarantorsNumLowerLimit',(text)=>{
    return <NumberInput min={0} decimalDigits={0}readOnly={props.readOnly} value={text} onChange={(e)=>_this.voInfo.setValue('guarantorsNumLowerLimit',e)}/>
  })
  _this.voInfo.setItemTemplate('shareholdingLowerLimit',(text)=>{
    return <NumberInput min={0}max={100} decimalDigits={2}readOnly={props.readOnly} value={text} onChange={(e)=>_this.voInfo.setValue('shareholdingLowerLimit',e)}/>
  })
}

// 卖方增信change事件
const sellerCreditIncChangeEvent = () =>{
  // 卖方增信
  let sellerCreditIncType = _this.voInfo.getValue('sellerCreditInc');
  if(sellerCreditIncType && sellerCreditIncType.includes('OTHER')) {
    _this.voInfo.setItemRequired('sellerCreditIncSupp', true);
  } else {
    _this.voInfo.setItemRequired('sellerCreditIncSupp', false);
  }
}

// 品牌方增信change事件
const brandCreditIncChangeEvent = () =>{
  // 品牌方增信
  let brandCreditIncType = _this.voInfo.getValue('brandCreditInc');
  if(brandCreditIncType && brandCreditIncType.includes('OTHER')) {
    _this.voInfo.setItemRequired('brandCreditIncSupp', true);
  } else {
    _this.voInfo.setItemRequired('brandCreditIncSupp', false);
  }
  // 【品牌方增信主体】在【品牌方增信】选择后为必输字段
  if(brandCreditIncType) {
    _this.voInfo.setItemRequired('brandCreditIncCust', true);
    _this.voInfo.setItemRequired('brandCreditIncCustIds', true);
  } else{
    _this.voInfo.setItemRequired('brandCreditIncCust', false);
    _this.voInfo.setItemRequired('brandCreditIncCustIds', false);
  }

}

// 保存
const saveCreditIncConstInfo =async(cb) => {
  await _this.voInfo.setValue('productId',cb.productId);
    return _this.voInfo.saveData()
}
// 暂存
const tempSaveCreditIncConstInfo = (cb) => {
  _this.voInfo.setValue('productId',cb.productId);
  nextTick(()=>{
    return _this.voInfo.saveWithoutValidate()
  })
}

const _renderCreditIncConstInfo = () => {
  return (
      <DetailInfo
          dataFormId="product-CreditIncConstInfo"
          saveMessageEnable={false}
          dataReady={dataReady}
          formReady={formReady}
          params={{productId: _this.roId}}
          reading={props.readOnly}
          contextPath={'Prod'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveCreditIncConstInfo,
  tempSaveCreditIncConstInfo
})
</script>
<style lang='less'>

</style>
