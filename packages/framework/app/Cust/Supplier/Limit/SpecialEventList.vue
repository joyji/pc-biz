<template>
  <component :is='render'></component>
</template>

<script setup lang="jsx">

import AddSpecialEventPicker from './AddSpecialEventPicker.vue';
import {Fieldset} from "@amix/components";
const props = defineProps(['suppId'])
const _this = getCurrentInstance().proxy;


const formReady = (volist) => {
  _this.volist = volist;
  _this.volist.addButton([{
    name: '新增',
    onClick: addSpecialEvent
  },{
    name: '删除',
    selectBind: true,
    onClick: deleteSpecialEvent
  }
]);
}

const deleteSpecialEvent = () => {
  const rows = _this.volist.getSelectedRows();
  _this.volist.invoke('hasAuthorityDel',{datas:rows}).then(() => {
    _this.$Modal.confirm({
      title: '确认操作',
      content: '请确认是否删除该记录',
      onOk: () => {
        _this.volist.deleteRows(rows);
      }
    })
  }).catch(e=>{
    _this.$Message.error(e.message)
  })
}

const addSpecialEvent = () => {
  _this.$openModal(<AddSpecialEventPicker suppId = {props.suppId}/>, {
    defaultButton: true,
    title: '特殊事项',
    width: '34%',
    onOk: (modal, component, btn) => {
      component.saveInfo((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh()
        } else {
          btn.setLoading(false)
        }
      })
    }
  });
}


const tableRefresh = () => {
  _this.volist.refresh();
}

const render = () => {
  return (
    <Fieldset legend="特殊事项">
      <DataTable
          dataFormId="supplier-SpecialEventList"
          params={{suppId: props.suppId}}
          selectionType="multiple"
          contextPath={'cust'}
          formReady={formReady}
      />
    </Fieldset>
  )
}

</script>
<style lang='less'>

</style>
