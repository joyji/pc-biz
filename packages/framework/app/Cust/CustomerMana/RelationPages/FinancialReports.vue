<template>
  <component :is='_renderFinancialReports'></component>
</template>

<script lang="jsx" setup>
import FinancialReportsInfo from './FinancialReportsInfo.vue'

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object
})

onUnmounted(() => {

})

const formReady = (voList) => {
  insThis.voList = voList

  if(!props.param.readOnly){
    insThis.voList.addButton(
    [
      {
     type: 'primary',
      name: '新增',
      onClick: add
    },
    {
      selectBind: true,
      name: '查看报表',
      onClick: todetail
    }]
  )
  }else{
    insThis.voList.addButton(
    [

    {
      selectBind: true,
      name: '查看报表',
      onClick: todetail
    }]
  )
  }
  
}

const dataReady = (voList) => {
};
const todetail = () =>{
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  _this.$openModal(<FinancialReportsInfo param = {{id : selectedRows[0].financialReportsId,custId:null}}/>, {
      title: '财务报表详情',
      ...props,
      readonly,
      onOk: (modal, component) => {
        component.addSave((errors, values) => {
          if (!errors) {
            modal.close()  // 请求成功处理
            tableRefresh()
          }
        })
      },
      // refresh:() => {/* 保存后刷新处理 */}
    })
}
const add = () =>{
_this.$openModal(<FinancialReportsInfo param = {{id : null, custId:props.param.id,isAdd:'Y'}}/>, {
    title: '新增财务报表',
    defaultButton: true,
    onOk: (modal, component) => {
      component.addSave((errors, values) => {
        if (!errors) {
          modal.close()
          tableRefresh()
        }
      })
    },
}
)
}

const deleteFinancialReports = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: langData.base.appframe.system.areYouSureYouDeleteTheseInstitutions,
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _renderFinancialReports = () => {
  return (
      <DataTable
         dataFormId="cust-FinancialReports"
         formReady={formReady}
         dataReady={dataReady}
         contextPath={'cust'}
         params={{id: props.param.id}}
      />
  )
}
</script>
<style lang='less'>
</style>

