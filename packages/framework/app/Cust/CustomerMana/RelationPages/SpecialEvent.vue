<template>
  <component :is='_renderSpecialEvent'></component>
</template>

<script lang="jsx" setup>
import { onMounted, onUnmounted } from 'vue';
import SpecialEventInfo from './SpecialEventInfo.vue'


let _this  = getCurrentInstance().proxy
let insThis = {}
const props = defineProps({
  param : Object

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
    } ,
    {
      selectBind: true,
      type: 'primary',
      name: '删除',
      onClick: handleDelete
    }
    ]
  )
  }
}

const dataReady = (voList) => {
  insThis.voList = voList

};

const add = () =>{
_this.$openModal(<SpecialEventInfo param = {{id : null, custId:props.param.id}}/>, {
    title: '新增特殊事项',
    width:'50%',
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

onUnmounted(() => {

})

const _renderSpecialEvent = () => {
  return (
      <DataTable
         dataFormId="cust-SpecialEvent"
         formReady={formReady}
         dataReady={dataReady}
         params={{id: props.param.id}}
         contextPath={'cust'}
      />
  )
}
</script>
<style lang='less'>
</style>

