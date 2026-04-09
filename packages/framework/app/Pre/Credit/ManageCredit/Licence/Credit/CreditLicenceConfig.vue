<template>
  <component :is='_renderCreditLicenceConfig'></component>
</template>

<script lang="jsx" setup>

import CreditLicenceSingle from './CreditLicenceSingle.vue';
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
      permissionCode: 'B350',
      icon: 'Icon-Btn-Add-2',
      onClick: addCreditLicenceConfig
    }, {
      name: '修改',
      type: 'primary',
      permissionCode: 'B351',
      selectBindTip:'请选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyCreditLicenceConfig
    },{
      name: '删除',
      type: 'primary',
      permissionCode: 'B352',
      selectBindTip:'请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteCreditLicenceConfig
    },{
      name: '操作记录',
      permissionCode: 'B353',
      type: 'secondary',
      onClick: showHist
    },]);
  // _this.voList.addButton(
  //   [{
  //     selectBind: true,
  //     
  //     name: langData.base.appframe.system.delete,
  //     onClick: deleteCreditLicenceConfig
  //   }]
  // )
}
const showHist = () => {
  _this.$openModal(<LicenceHist param={{licenceType:'credit'}} />, {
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
//credit-PickProduct
const addCreditLicenceConfig = ()=>{
  _this.$openModal(<CreditLicenceSingle param={{licenceId:null}} />, {
    title:"新增信审牌照",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCreditLicenceSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
}

const modifyCreditLicenceConfig = ()=>{
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<CreditLicenceSingle param={{licenceId:row.id}} />, {
    title:"修改信审牌照:" +  row.licenceName,
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveCreditLicenceSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
}

const deleteCreditLicenceConfig = () => {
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

const _renderCreditLicenceConfig = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={20}
         autoScroll={true}
         contextPath={'pre'}
         selectionType="single"
         params={{licenceType:'credit'}}
      />
  )
}
</script>
<style lang='less'>
</style>

