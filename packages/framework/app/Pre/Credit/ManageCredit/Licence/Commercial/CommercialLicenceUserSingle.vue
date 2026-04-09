<template>
  <component :is='_renderCommercialLicenceUserSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('licenceType','commercial')
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('userNameExtend', () => {
      return (
        <DataTablePicker
          dataFormId="creditconfig-BizLicenceUser_PickUser"
          pageSize={10}
          contextPath="config"
          title = '请选择'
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



const saveCommercialLicenceUserSingle = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderCommercialLicenceUserSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-LicenceUserSingle"
          dataReady={dataReady}
          formReady={formReady}
          contextPath={'pre'}
          params={{id: props.param.licenceUserId,licenceType:'commercial'}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveCommercialLicenceUserSingle
})
</script>
<style lang='less'>

</style>
