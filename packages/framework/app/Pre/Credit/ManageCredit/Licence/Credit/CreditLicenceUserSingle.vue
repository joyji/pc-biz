<template>
  <component :is='_renderCreditLicenceUserSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('licenceType','credit')
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('userNameExtend', () => {
      return (
        <DataTablePicker
          dataFormId="creditconfig-BizLicenceUser_PickUser"
          pageSize={10}
          title = '请选择'
          contextPath="config"
          onOk={(e, row) => {
            row && _this.voInfo.setData({
              userNameExtend: row.name + '(' + row.code+')',
              userId: row.id,
              userName: row.name,
              userOrgName:row.orgName,
              userCode:row.code
            });
          }}
        />
      );
    });
}



const saveCreditLicenceUserSingle = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    }
    cb(err, values)
  })
}

const _renderCreditLicenceUserSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-LicenceUserSingle"
          dataReady={dataReady}
          formReady={formReady}
          params={{id: props.param.licenceUserId,licenceType:'credit'}}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveCreditLicenceUserSingle
})
</script>
<style lang='less'>

</style>
