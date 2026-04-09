<template>
  <component :is='_renderCreditLicenceSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('licenceType','credit')
}

const iconClick=()=>{
  return false;
}
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('productName', () => {
    return (
      <DataTablePicker
        dataFormId="product-prodQueryToolsList"
        majorKey={'productId'}
        contextPath="prod"
        selectionType={"multiple"}
        pageSize={10}
        title = '请选择金融产品'
        iconClick={iconClick}
        onOk={(e, rows) => {
          if(rows){
            _this.voInfo.setData({
              productIList: rows,
              productName :rows.map(r=>r.productName).join(',')
            });
            
          }
        }}
      />
    );
  }); 
}

const saveCreditLicenceSingle = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      cb(err, values)
    }
    
  })
}

const _renderCreditLicenceSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-LicenceSingle"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.param.licenceId,licenceType:'credit'}}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveCreditLicenceSingle
})
</script>
<style lang='less'>

</style>
