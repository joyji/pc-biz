<template>
  <component :is='_renderBizLicenceSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  
  _this.voInfo.setValue('licenceType','biz')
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
        contextPath="prod"
        majorKey={'productId'}
        iconClick={iconClick}
        params={{}}
        selectionType={"multiple"}
        pageSize={10}
        title = '请选择金融产品'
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

const saveBizLicenceSingle = (cb) => {
  _this.voInfo.saveData((err, values) => {
    cb(err, values)
  })
}

const _renderBizLicenceSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-LicenceSingle"
          dataReady={dataReady}
          contextPath={'pre'}
          formReady={formReady}
          params={{id: props.param.licenceId,licenceType:'biz'}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveBizLicenceSingle
})
</script>
<style lang='less'>

</style>
