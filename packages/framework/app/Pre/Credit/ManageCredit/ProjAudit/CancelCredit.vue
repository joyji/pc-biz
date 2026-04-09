<template>
  <component :is='_renderCancelCredit'></component>
</template>

<script lang="jsx" setup>
import {DetailInfo} from "@amix/components"


let _this  = getCurrentInstance().proxy
const props = defineProps(["param"])

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const pickCancelCreditFormReady = (volist)=>{
  volist.addTemplate([
    <div style="font-weight: bold; color:red;margin-right: 20px;">项目名下无已发起出具合同，可发起项目撤销！</div>
  ]);
}

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('projNo', () => {
    return (<DataTablePicker
            dataFormId="credit-PickCancelCredit"
            formReady={pickCancelCreditFormReady}
            pageSize={10}
            title='请选择项目'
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

const saveCancelCredit = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    } else {
      cb(err, values)
      _this.$refresh()
    }

  })
}

const _renderCancelCredit = () => {
  return (
      <DetailInfo
          dataFormId="credit-CancelCredit"
          formReady={formReady}
          dataReady={dataReady}
          contextPath={'pre'}
      />
  )
}
defineExpose({
  saveCancelCredit
})
</script>
<style lang='less'>

</style>
