<template>
  <component :is='_renderEnterpriseRelated'></component>
</template>

<script lang="jsx" setup>
import EnterpriseRelatedInfo from './EnterpriseRelatedInfo.vue'

let _this  = getCurrentInstance().proxy
let insThis = {}

const props = defineProps({
  param : Object
})

onUnmounted(() => {

})

const formReady = (voList) => {
  insThis.voList = voList
  if(props.param.readOnly){
    insThis.voList.addButton(
    [
    {
      selectBind: true,
      name: '查看详情',
      onClick: todetail
    }]
  )
  }else{
    insThis.voList.addButton(
    [
      {
      type: 'primary',
      name: '新增',
      onClick: add
    },
    {
      type: 'primary',
      selectBind: true,
      name: '修改',
      onClick: updateRow
    }
    ,
    {
      type: 'primary',
      selectBind: true,
      name: '删除',
      onClick: deleteContactsInfo
    }
    ,
    {
      selectBind: true,
      name: '查看详情',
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
  _this.$openModal(<EnterpriseRelatedInfo param = {{id : selectedRows[0].enterpriseRelatedId,custId:props.param.custId,readOnly:true}}/>, {
      title: '企业详情',
      ...props,
      readonly,
      onOk: (modal, component) => {}
  })
}

const add = () =>{
_this.$openModal(<EnterpriseRelatedInfo param = {{id : null, custId:props.param.id,isAdd:'Y'}}/>, {
    title:'新增关联企业',
    // width:'600px',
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
const tableRefresh = () => {
  insThis.voList.refresh();
}
const updateRow = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.error('请选择一条信息');
    return;
  }
   _this.$openModal(<EnterpriseRelatedInfo param = {{id : selectedRows[0].enterpriseRelatedId,custId:null,isUpdate:'Y'}}/>, {
      title: '修改关联企业',
      defaultButton: true,
      ...props,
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



const handleDelete = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: '删除确认',
    content: `您确定删除吗？删除后数据不可恢复！`,
    okText: '确定',
    cancelText: '取消',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows);
    }
  });
}
const deleteContactsInfo = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: '删除确认',
    content: '请确认是否删除该记录？',
    onOk: () => {
      insThis.voList.deleteRows(selectedRows)
    },
    onCancel() {

    }
  })
}
const deleteEnterpriseRelated = () => {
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


const _renderEnterpriseRelated = () => {
  return (
      <DataTable
         dataFormId="cust-EnterpriseRelated"
         formReady={formReady}
         contextPath={'cust'}
         dataReady={dataReady}
         params={{id: props.param.id}}
      />
  )
}
</script>
<style lang='less'>
</style>

