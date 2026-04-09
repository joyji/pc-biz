<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>
import {DatePicker, DetailInfo} from "@amix/components"
import numeral from "numeral";
import dayjs from "dayjs";

const props = defineProps(["param", "reading"])
let _this = getCurrentInstance().proxy
import {nextTick} from "vue";

const state = reactive({
  readOnly: props.reading,
})

const formReady = (voInfo) => {
  _this.voInfo = voInfo
  _this.voInfo.setItemSuffix('name', () => {
    return (
        <DataTablePicker
            dataFormId="creditconfig-CreditExpertSinglePick"
            contextPath="config"
            pageSize={10}
            title = '请选择'
            majorKey='code'
            onOk={(e, row) => {
              row && _this.voInfo.setData({
                name: row.name,
                code: row.code,
                workNo: row.workNo,
                orgId: row.orgId,
                orgName:row.orgName,
              });
            }}
        />
    );
  });
}

const dataReady = (voInfo) => {
  _this.voInfo = voInfo
}

const saveData = (cb) => {
  _this.voInfo.saveData((err, values) => {
    if (err) {
      _this.$Message.error(langData.base.appframe.system.saveFailed)
    }
    cb(err, values)
  })
}

const _render = () => {
  return (
      <DetailInfo
          dataFormId="credit-CreditExpertListSingle"
          dataReady={dataReady}
          formReady={formReady}
          reading={props.reading}
          contextPath={'pre'}
          params={{id: props.param.id}}
      />
  )
}
defineExpose({
  saveData,
})
</script>
<style lang='less'>

</style>
