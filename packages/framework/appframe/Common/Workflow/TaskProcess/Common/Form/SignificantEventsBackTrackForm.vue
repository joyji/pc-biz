<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import {DataTablePicker, DetailInfo, NumberInput, openModal} from '@amix/components';
import TaskSelect from "../../../WorkflowTaskProcessor/TaskSelect.vue";


const _this = getCurrentInstance().proxy;
const props = defineProps({
  comment:String,
  taskId:String,
  procInstId:String,
  activityId:String,
});
let insThis = {}
const state = reactive({

});
const formReady = (voinfo) =>{
    insThis.voinfo = voinfo;

  insThis.voinfo.setItemSuffix('taskName', (text, record) => {
    return <Icon type="Icon-Form-SelectPopup-Nomal" onClick ={chooseactivityName} />
  })
  changeAction(insThis.voinfo.getValue('action'))
  insThis.voinfo.setItemOnChange('action',(text)=>{
    changeAction(text)
  })
}
const changeAction = (text)=>{
  if(text&&text==='sceOthers'){
    insThis.voinfo.setItemRequired('comment',true)
  }else{
    insThis.voinfo.setItemRequired('comment',false)

  }
}

const chooseactivityName = () => {
  openModal(h(TaskSelect,{
    taskId:props.taskId,
    autoConfig:true,
    procInstId:props.procInstId
  }), {
    onOk: (modal,component,btn) =>{
      let selectedRow = component.getSelectedRow();
      insThis.voinfo.setValue('taskName',selectedRow.taskName)
      insThis.voinfo.setValue('activityId',selectedRow.taskKey)
      modal.close()
    },
    defaultButton: true,
    title:'请选择退回节点'
  })
}
const onSubmit = ()=>{
  return new Promise((resolve,reject)=>{
    insThis.voinfo.validate((err,values)=>{
      if(!err){
        resolve(insThis.voinfo.getData())
      }else{
        _this.$Message.warn('存在必输项未输入！')
        reject()
      }
    })
  })
}
const render = () => {
  return <DetailInfo
      dataFormId={'workflow-SignificantEventsBackInfo'}
    contextPath={'workflow'}
    formReady={formReady}
    />
}
defineExpose({
  onSubmit:onSubmit
})
</script>

<style lang='less'>

</style>
