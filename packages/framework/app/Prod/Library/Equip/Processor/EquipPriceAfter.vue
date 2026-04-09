<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>

import {DetailInfo,Message} from "@amix/components";
let _this  = getCurrentInstance().proxy
const props = defineProps(["params","readOnly","taskDefKey",'formReady','workflowTask']);
const state = reactive({
  status:false
})
const dataReady = async (voInfo) => {
  if (props.taskDefKey==='BrandEquipChangeFlow_006' && !props.workflowTask.finishTime){
    _this.voInfo.setValueReadonly('isDealerAuthCert',false)
    _this.voInfo.setItemRequired('isDealerAuthCert',true)
  } else if (props.taskDefKey==='BrandEquipChangeFlow_001' && !props.readOnly){
    _this.voInfo.setValueReadonly('isDealerAuthCert',false)
    _this.voInfo.setItemRequired('isDealerAuthCert',false)
  } else {
    _this.voInfo.setValueReadonly('isDealerAuthCert',true)
    _this.voInfo.setItemRequired('isDealerAuthCert',false)

  }
}


const getData = () => {
   return _this.voInfo.getData()
}

const savePriceData=()=>{
  _this.voInfo.save();
}
const formReady = async (voInfo) => {
  props.formReady&&props.formReady(voInfo)
  console.log('PriceDetail_ChangeAfter',props)
  _this.voInfo = voInfo;
  //校验价格下限(元)
  _this.voInfo.setItemOnChange('priceLowerLimit', (value) => {
    checkPriceLowerLimit(value);
   });

  //校验价格上限(元)
  _this.voInfo.setItemOnChange('priceUpperLimit', (value) => {
    checkPriceUpperLimit(value);
  });
  if (props.taskDefKey !== 'BrandEquipChangeFlow_001' || props.readOnly) {
      _this.voInfo.setValueReadonly('priceLowerLimit',true);
      _this.voInfo.setValueReadonly('priceUpperLimit',true);
    _this.voInfo.setValueReadonly('isDealerAuthCert',true);
    }
  boolean = props.workflowTask.finishTime;
  if (props.taskDefKey == 'BrandEquipChangeFlow_006'&& !props.workflowTask.finishTime) {
    _this.voInfo.setValueReadonly('isDealerAuthCert',false);
  }
}
defineExpose({
  getData,
  savePriceData
})

const checkPriceLowerLimit = (value) =>{
  if (value) {
    if(value < 0){
      _this.$Message.error('价格下限必须大于0!');
      _this.voInfo.setValue('priceLowerLimit',0);
    }
    let priceUpperLimit = _this.voInfo.getValue('priceUpperLimit');
    if (value > priceUpperLimit && priceUpperLimit != 0) {
      _this.$Message.error('上限价格不能小于下限价格!');
      _this.voInfo.setValue('priceLowerLimit',0);
      _this.voInfo.setValue('priceUpperLimit',0);
    }
  }
}

const checkPriceUpperLimit = (value) =>{
  let priceLowerLimit = _this.voInfo.getValue('priceLowerLimit');
  if (value && priceLowerLimit) {
    if (value < priceLowerLimit) {
      _this.$Message.error('上限价格不能小于下限价格!');
      _this.voInfo.setValue('priceLowerLimit',0);
      _this.voInfo.setValue('priceUpperLimit',0);
    }
  }
}
const render = () => {
  return (
      <DetailInfo
          dataFormId="equip-PriceDetail_ChangeAfter"
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'Prod'}
          params={{recordId:props.params.recordId}}
          reading={props.readOnly&&props.taskDefKey !== 'BrandEquipChangeFlow_001'&&props.taskDefKey !== 'BrandEquipChangeFlow_006'}
      />
  )
}

</script>