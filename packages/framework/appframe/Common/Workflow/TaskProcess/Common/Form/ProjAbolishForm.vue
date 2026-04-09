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
  const formReady = (info) =>{
    insThis.voinfo = info;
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
        dataFormId={'workflow-ProjectAbolishInfo'}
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
  