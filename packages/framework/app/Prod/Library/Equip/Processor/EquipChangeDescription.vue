<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import { cache } from "@amix/tools";
import {DetailInfo} from "@amix/components";
import EquipChangeDescription from "./EquipChangeDescription.vue";
let _this  = getCurrentInstance().proxy;
const props = defineProps(["params",'readOnly','formReady']);

onMounted(()=>{
  // console.log("props1----",props.procId)
})
const getData = () => {
   return _this.voInfo.getData()
}
const saveData = (cb) => {
  EquipChangeDescription.value.saveData()
};

const formReady = async (voInfo) => {
  _this.voInfo = voInfo;
  props.formReady&&props.formReady(voInfo);

  const roles = cache.getUser().roles;
  if (!props.readOnly){
    let hasRoles = roles.filter(item => ['R0205'].includes(item.code)).length;
    if (hasRoles > 0){
      _this.voInfo.setItemSuffix('managerName', (value, item) => {
        return appendManageInput();
      });
    }
  }
}

const appendManageInput = () => {
  return <DataTablePicker
      dataFormId="customer-CreditManagerList"
      pageSize={10}
      title='请选择项目经理'
      onOk={(e, row) => {
        row && _this.voInfo.setData({
          managerId: row.id,
          managerName: row.name
        });
      }}
      contextPath={'config'}
  />
}
const render = () => {
    return (
        <DetailInfo
            dataFormId="equip-ChangeDescription"
            formReady={formReady}
            reading={props.readOnly}
            contextPath={'Prod'}
            params={{recordId:props.params.recordId}}
        />
    )
  }
defineExpose({
  getData,
  saveData
})


</script>