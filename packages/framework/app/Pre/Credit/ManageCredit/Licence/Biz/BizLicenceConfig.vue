<template>
  <component :is='_renderBizLicenceConfig'></component>
</template>

<script lang="jsx" setup>

import BizLicenceSingle from './BizLicenceSingle.vue';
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
      permissionCode: 'B342',
      onClick: addBizLicenceConfig
    }, {
      name: '修改',
      type: 'primary',
      permissionCode: 'B343',
      selectBindTip:'请选择一条数据',
      selectBind: rows => choseOne(rows),
      onClick: modifyBizLicenceConfig
    },{
      name: '删除',
      type: 'primary',
      permissionCode: 'B344',
      selectBindTip:'请选择一条数据',
      selectBind: rows => isBtnDisabled(rows),
      onClick: deleteBizLicenceConfig
    },
    {
      name: '操作记录',
      type: 'secondary',
      permissionCode: 'B345',
      onClick: showHist
    },]);
  // _this.voList.addButton(
  //   [{
  //     selectBind: true,
  //     
  //     name: langData.base.appframe.system.delete,
  //     onClick: deleteBizLicenceConfig
  //   }]
  // )
}
const showHist = () => {
  _this.$openModal(<LicenceHist param={{licenceType:'biz'}} />, {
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
const addBizLicenceConfig = ()=>{
  _this.$openModal(<BizLicenceSingle param={{licenceId:null}} />, {
    title:"新增业务牌照",
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveBizLicenceSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
}

const modifyBizLicenceConfig = ()=>{
  const row = _this.voList.getSelectedRow();
  _this.$openModal(<BizLicenceSingle param={{licenceId:row.id}} />, {
    title:"修改业务牌照:" +  row.licenceName,
    defaultButton: true,
    ...props,
    onOk: (modal, component) => {
      component.saveBizLicenceSingle((errors, values) => {
        if(!errors){
          modal.close();
        }
        tableRefresh();
      })
    },
    refresh: tableRefresh
  })
}

const deleteBizLicenceConfig = () => {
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

const _renderBizLicenceConfig = () => {
  return (
      <DataTable
         dataFormId="credit-LicenceList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={20}
         selectionType="single"
         contextPath={'pre'}
         params={{licenceType:'biz'}}
         autoScroll={true}
      />
  )
}
</script>
<style lang='less'>
</style>

