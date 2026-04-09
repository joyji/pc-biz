<template>
  <component :is='_renderAddProjModify'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}
const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('projNo', () => {
      return (<DataTablePicker
                  dataFormId="credit-PickModifyProj"
                  pageSize={10}
                  title = '请选择项目'
                  onOk={(e, row) => {
                    row && _this.voInfo.setData({
                      projManageId: row.projManageId,
                      projNo: row.projNo,
                      lesseeName: row.lesseeName,
                      lesseeIdType: row.lesseeIdType,
                      lesseeIdNo: row.lesseeIdNo,
                      projManagerName: row.projManagerName,
                      departmentName: row.departmentName,
                    });
                  }}
                />
      );
    }); 

}

const saveAddProjModify = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      cb(err, values)
      _this.$refresh()
    }
    
  })
}

const _renderAddProjModify = () => {
  return (
      <DetailInfo
          dataFormId="credit-AddProjModify"
          formReady={formReady}
          contextPath={'pre'}
            dataReady={dataReady}
      />
  )
}
defineExpose({
  // 暴露方法供父组件调用
  saveAddProjModify
})
</script>
<style lang='less'>

</style>
