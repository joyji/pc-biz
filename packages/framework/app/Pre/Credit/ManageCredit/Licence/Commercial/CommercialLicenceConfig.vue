<template>
  <component :is='_renderCommercialLicenceConfig'></component>
</template>

<script lang="jsx" setup>

import CommercialLicenceSingle from './CommercialLicenceSingle.vue';
import LicenceHist from '../History/LicenceHist.vue';
let _this  = getCurrentInstance().proxy
const props = defineProps({
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
      {
      name: '新增',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      permissionCode: 'B346',
      onClick: addCommercialLicenceConfig
    }, {
      name: '修改',
      type: 'secondary',
      permissionCode: 'B347',
      selectBindTip:'请选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyCommercialLicenceConfig
    },{
      name: '删除',
      type: 'secondary',
      permissionCode: 'B348',
      selectBindTip:'请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteCommercialLicenceConfig
    },{
      name: '操作记录',
      type: 'secondary',
      permissionCode: 'B349',
      onClick: showHist
    },]);
}
const showHist = () => {
  _this.$openModal(<LicenceHist param={{licenceType:'commercial'}} />, {
    title:"操作记录",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
    },
    refresh: tableRefresh
  })
}
const choseOne = (rows) => {
  return rows.length != 1;
}

const isBtnDisabled = (rows) => {
  return rows.length < 1;
}
const dataReady = (voList) => {
};
const addCommercialLicenceConfig = ()=>{
  _this.$openModal(<CommercialLicenceSingle param={{licenceId:null}} />, {
    title:"新增商务牌照配置",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCommercialLicenceSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
}

const modifyCommercialLicenceConfig = ()=>{
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<CommercialLicenceSingle param={{licenceId:row.id}} />, {
    title:"修改业务牌照:" +  row.licenceName,
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCommercialLicenceSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
}

const deleteCommercialLicenceConfig = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '确认删除吗?',
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel() {
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderCommercialLicenceConfig = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceListCommercial"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={20}
         contextPath={'pre'}
         selectionType="single"
         autoScroll={true}
         params={{licenceType:'commercial'}}
      />
  )
}
</script>
<style lang='less'>
</style>

