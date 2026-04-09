<template>
  <component :is='_renderThirdPart'></component>
</template>

<script lang="jsx" setup>

import ThirdPartAdd from './ThirdPartAdd.vue'

let _this  = getCurrentInstance().proxy
const props = defineProps({
  param:Object
})

const state = reactive({
})

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton(
      [{
        name: langData.base.appframe.system.add,
        type: 'primary',
        icon: 'Icon-Btn-Add-2',
        permissionCode: 'B17',
        onClick: addThirdPart
      }, {
        selectBind: true,
        name: '修改',
        type: 'primary',
        permissionCode: 'B18',
        onClick: editThirdPart
      }, {
        selectBind: true,
        type: 'primary',
        permissionCode: 'B19',
        name: langData.base.appframe.system.delete,
        onClick: deleteThirdPart
      }]
  )
  
  _this.voList.setColumnTemplate('custName', (text, record, i) => {
    return <a onClick={() => toDetail(record,true)}>{text}</a>;
  })
  _this.voList.setColFixed(['custCode','custName'],'left')
}

const toDetail = (record,readOnly)=> {
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/ThirdPart/ThirdPartInfo',{
    id :record.id,
    readOnly,
    refreshTable:()=>_this.voList.refresh()
  })
}
const toDetailInvokeQcc = (record,readOnly)=> {
    addModal && addModal.close();
  _this.$flexTabs.open(record.custName,'Cust/CustomerMana/ThirdPart/ThirdPartInfo',{
    id :record.id,
    readOnly,
    QCCFlag:true,
    refreshTable:()=>_this.voList.refresh()
  })
}
const dataReady = (voList) => {
};

const closeModel= ()=>{
  addModal.close()
}
let isAddingThird=false;
let addModal=null;
const addThirdPart = () => {
  addModal = _this.$openModal(<ThirdPartAdd param={{closeModel:closeModel}}/>, {
      title: '新增第三方客户',
      defaultButton: true,
      width:'480px',
      ...props,
      onOk: (modal, component) => {
        component.getVoInfo().validate(error => {
        if (!error) {
          _this.$Modal.confirm({
            title: '提示',
            content: `请确认【${component.getVoInfo().getValue('custName')}】客户的证件号码【${component.getVoInfo().getValue('custCertificateNo')}】是否填写准确，确认后系统不支持修改!`,
            onOk: async () => {
              if(isAddingThird) return;
              isAddingThird=true;
              await component.saveAddInfo(toDetailInvokeQcc)
              tableRefresh()
              isAddingThird=false;
            }
          })
        }
      })

      },
      onCancel:()=>{
        addModal = null;
      },
      refresh:() => {/* 保存后刷新处理 */}
    })

}

const editThirdPart = () => {
  const record = _this.voList.getSelectedRows()[0]
    toDetail(record,false)
}

const deleteThirdPart = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: '请确认是否删除该客户?',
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

const _renderThirdPart = () => {
  return (
      <DataTable
         dataFormId="cust-ThirdPartList"
         formReady={formReady}
         dataReady={dataReady}
         pageSize={20}
         autoScroll={true}
         contextPath={'cust'}
         params={{}}
      />
  )
}
</script>
<style lang='less'>
</style>

