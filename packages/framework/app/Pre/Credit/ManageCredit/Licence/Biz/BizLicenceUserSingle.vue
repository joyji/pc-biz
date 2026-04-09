<template>
  <component :is='_renderBizLicenceUserSingle'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param", "reading"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setValue('licenceType','biz')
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



const saveBizLicenceUserSingle = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      _this.$refresh()
    }
    cb(err, values)
  })
}

const _renderBizLicenceUserSingle = () => {
  return (
      <DetailInfo
          dataFormId="credit-LicenceUserSingle"
          dataReady={dataReady}
          contextPath={'pre'}
          formReady={formReady}
          params={{id: props.param.licenceUserId,licenceType:'biz'}}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveBizLicenceUserSingle
})
</script>
<style lang='less'>

</style>
