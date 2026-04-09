kans<template>
  <component :is='_renderCapitalStructure'></component>
</template>

<script lang="jsx" setup>
import CapitalStructureInfo from './CapitalStructureInfo.vue'

let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object

})

onUnmounted(() => {

})

const formReady = (voList) => {
  insThis.voList = voList
  if (props.param.readOnly) {
    insThis.voList.addButton(
        [{
          name: '查看详情',
          onClick: todetail
        }])
  } else {
    insThis.voList.addButton(
        [{
          type: 'primary',
          name: '新增',
          onClick: add
        },
          {
            type: 'primary',
            selectBind: true,
            name: '修改',
            onClick: updateRow
          },
          {
            type: 'primary',
            selectBind: true,
            name: '删除',
            onClick: handleDelete
          },
          {
            name: '查看详情',
            onClick: todetail
          }
        ]
    )
  }
}

const todetail = (voList) => {
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.error('请选择一条信息');
    return;
  }
  _this.$openModal(<CapitalStructureInfo param = {{id : selectedRows[0].capitalStructureId,custId:props.param.custId,readOnly:true}}/>, {
    title: '企业详情',
    ...props,
    readonly,
    onOk: (modal, component) => {
    }
  })
}

const dataReady = (voList) => {
  insThis.voList = voList
};

const deleteCapitalStructure = () => {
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
const add = () =>{
  _this.$openModal(<CapitalStructureInfo param = {{id : null, custId:props.param.id,isAdd:'Y'}}/>, {
      title: '新增股本结构',
      defaultButton: true,
      onOk: (modal, component) => {
        let ratio = 0.00;
        insThis.voList.getData().forEach( row => {
          ratio += row.shareholdingRatio;
        })

        ratio += component.getData().getValue('shareholdingRatio')
        if (ratio>100) {
          _this.$Message.info('所有持股人持股比例加总应小于等于100')
          return
        }

        component.addSave((errors, values) => {
          if (!errors) {
            modal.close()
            tableRefresh()
          }
        })
      },
  })
}

const updateRow = () => {
  const selectedRows = insThis.voList.getSelectedRows()
  if (selectedRows.length!=1) {
    _this.$Message.info('请选择一条信息')
    return;
  }
 
   _this.$openModal(<CapitalStructureInfo param = {{id : selectedRows[0].capitalStructureId,custId:null,isUpdate:'Y'}}/>, {
      title: '修改股本结构',
      defaultButton: true,
      ...props,
      onOk: (modal, component) => {
        let ratio = 0.00;
        insThis.voList.getData().forEach( row => {
          if (row.capitalStructureId !== component.getData().getValue('capitalStructureId'))
          ratio += row.shareholdingRatio;
        })

        ratio += component.getData().getValue('shareholdingRatio')
        if (ratio>100) {
          _this.$Message.info('所有持股人持股比例加总应小于等于100')
          return
        }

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

const tableRefresh = () => {
  insThis.voList.refresh()
}

const _renderCapitalStructure = () => {
  return (
      <DataTable
         dataFormId="cust-CapitalStructure"
         formReady={formReady}
         dataReady={dataReady}
         showPagination={false}
         contextPath={'cust'}
         pageSize={200}
         params={{id: props.param.id}}
      />
  )
}
</script>
<style lang='less'>
</style>

