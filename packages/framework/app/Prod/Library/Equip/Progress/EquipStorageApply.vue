<template>
  <component :is="render"></component>
</template>
<script lang="jsx" setup>
import {useAppStore} from "@/stores/app";
import {DataTable, Fieldset} from "@amix/components";
import EquipStorageRelationList from './EquipStorageRelationList.vue'
import {cache} from '@amix/tools'
import {reactive} from "vue";

const store = useAppStore();
const _this = getCurrentInstance().proxy;
const props = defineProps(['param','readOnly']);
const storageRelationList=ref();

const state = reactive({
  managerId: '',
});
const formReady = (voInfo) => {
  _this.voInfo = voInfo;
  state.managerId =  _this.voInfo.getValue("managerId");
  if (props.param.workflowTask.taskDefKey === 'EquipStorageFlow_03'){
    _this.voInfo.setValueReadonly('remarks', true);
  }else {
    _this.voInfo.setValueReadonly('remarks', props.readOnly);
  }
  const roles = cache.getUser().roles;
  if (["EquipStorageFlow_01","BrandEquipChangeFlow_001"].contains(props.param.workflowTask.taskDefKey)){
    let hasRoles = roles.filter(item => ['R0205'].includes(item.code)).length;
    if (hasRoles > 0){
      _this.voInfo.setItemSuffix('managerName', (value, item) => {
        return appendManageInput();
      });
    }
  }
  _this.voInfo.setItemOnChange('managerId', (value) => managerIdOnchange(value));
};

const managerIdOnchange = (value) => {

  state.managerId = value;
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

const submit = () => {
  return new Promise((resolve,reject)=>{
    Promise.all([
      submitAll()
    ]).then(res=>{
      resolve();
    }).catch(e=>{
      reject(e)
    });
  });
}

const submitAll = () => {
  if (storageRelationList.value.judgeRequired() && props.param.workflowTask.taskDefKey === 'EquipStorageFlow_03'){
    throw new Error("是否须获取经销商授权书及是否同意入库不能为空！");
  }else {
    return saveInfo();
  }
}


const saveInfo = () => {
  return _this.voInfo.saveData();
}

const temporarilySave = () => {
  saveAllWithoutValidate();
}


const saveAllWithoutValidate = () => {
  return _this.voInfo.saveWithoutValidate();
}

const closeTab = () => {
  const activeTabId = store.activeTabId
  _this.$flexTabs.close(activeTabId);
}


const render = () => {
  return (
    <div>
      <Fieldset legend={"入库基本信息"}>
        <DetailInfo
          dataFormId="equip-EquipStorageApply"
          formReady={formReady}
          params={{storageRecordId : props.param.storageRecordId}}
          contextPath={'Prod'}
          readOnly={props.param.readOnly}
        />
      </Fieldset>
      <EquipStorageRelationList ref={storageRelationList} readOnly={props.readOnly} taskDefKey={props.param.workflowTask.taskDefKey} storageRecordId = {props.param.storageRecordId}
                                managerId = {state.managerId}/>
    </div>
  );
};

defineExpose({
  submit,
  temporarilySave
})
</script>

<style lang="less"></style>
