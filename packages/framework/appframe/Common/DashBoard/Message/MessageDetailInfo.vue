<template>
    <component :is='render'></component>
  </template>
  
  <script setup lang='jsx'>
  import { Divider, Spin } from 'ant-design-vue';
  import { onMounted } from 'vue';
  
  const _this = getCurrentInstance().proxy;
  const props = defineProps({
  id:String
  });
  console.log(props);
  const state = reactive({
    record:{},
    loading:true,
    fileList:[]
  });
  
  onMounted(()=>{
    _this.$rest.get(`/dataform/data/one/configuration-MessageDetailInfo/id=${props.id}`).then(res=>{
      state.record = res.body
      state.loading = false
    })
  })
  const render=()=>{
    return <div class={'notice-view'}><Spin spinning={state.loading}>
      <div class={'notice-view-title'}>{state.record.title}</div>
      <div class={'notice-view-time'}>{state.record.senderVirName&&'发送人：'+state.record.senderVirName}</div>
      <div class={'notice-view-time'}>{state.record.sendTime&&'发送时间：'+state.record.sendTime}</div>
      {state.record.content&&<Divider/>}
      <div class={'notice-view-content'}>{state.record.content}</div>
     
      </Spin>
    </div>
  }
  </script>
  <style lang='less'>
  </style>
  