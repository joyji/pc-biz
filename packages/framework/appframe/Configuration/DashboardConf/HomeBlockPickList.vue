<!--
 * @Author: swei1 swei1@amarsoft.com
 * @Date: 2023-12-13 09:59:40
 * @LastEditors: swei1 swei1@amarsoft.com
 * @LastEditTime: 2023-12-13 10:09:36
 * @FilePath: /roface_vue/appframe/Configuration/DashboardConf/HomeBlockPickList.vue
 * @Description: 这是默认设置,请设置`customMade`, 打开koroFileHeader查看配置 进行设置: https://github.com/OBKoro1/koro1FileHeader/wiki/%E9%85%8D%E7%BD%AE
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>


let _this  = getCurrentInstance().proxy

const props = defineProps({
  roleId: String,
  pickedKey: {
    type: Array,
    default: () => []
  }
})

const state = reactive({
  voList: null,
  pickedRow: []
})

const formReady = (list) => {
  state.voList = list
}

const dataReady = (list) => {
  state.pickedRow = props.pickedKey
  state.voList.setSelectedRows(state.pickedRow)
}

const infoSave = (cb) => {
  let err
  const selectedRows = state.voList.getSelectedRows()
  selectedRows.forEach((element) => {
    element.roleId = props.roleId
  })
  state.voList.invoke('relateDashBoard', {...selectedRows})
      .then((data) => {
        _this.$Notify.success(`${langData.base.appframe.configuration.associatedSuccess}`)
        cb && cb(err)
      })
      .catch((error) => {
        _this.$Modal.info({
          content: error.message,
        })
        cb && cb(error)
      })
}

const render = () => {
  return (
      <DataTable
          dataFormId="configuration-HomeBlockPickList"
          formReady={formReady}
          dataReady={dataReady}
          selectionType={'multiple'}
          showPagination={false}
          pageSize={999}
          majorKey={'boardKey'}
      />
  )
}
defineExpose({
  infoSave
})
</script>

<style lang="less">
</style>
