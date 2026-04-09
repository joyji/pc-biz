<!--
 * @Author: xhan4
 * @Date: 2022-03-17 10:46:56
 * @LastEditTime: 2022-04-01 14:56:25
 * @LastEditors: rhuang
 * @Description: 详情MapData
-->
<template>
  <DetailInfo
      :dataReady="dataReady"
      :formReady="formReady"
      :params="{id: 18}"
      dataFormId="demo-MapPersonInfo"/>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy
const formReady = (formInfo) => {
  _this.formInfo = formInfo
  _this.formInfo.addButton([{
    name: langData.base.appframe.showCase.save,
    type: 'primary',
    icon: 'Icon-Btn-Save-3',
    onClick: saveData
  }])
}
const saveData = () => {
  console.log(2)
  _this.formInfo.saveData()
}

const dataReady = (dataInfo) => {
  console.log('voInfo', dataInfo)
}

</script>
<style lang="less">

</style>
