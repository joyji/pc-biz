<template>
    <a-form label-align="left" class="ro-direct-search" style="padding: 12px 20px 10px 20px" >
      <a-row justify="space-between" style="text-align: center;">
        <a-col :span="6" v-for="(item,index) in props.filters" v-bind="validateInfos[item.code]">
          <a-form-item :label="item.name">
        <a-input  v-model:value="formState[item.code]" :placeholder="'请输入'+item.name"></a-input>
      </a-form-item>
        </a-col>
        <a-col :span="6"  style="display: inline-flex; justify-content: flex-end; align-items: center;padding-right: 18px;">
        <Button type="secondary" @click="resetFields">重置</Button>
        <Button type="primary" style="margin:0 10px" @click="doSearch">搜索</Button>
       
        </a-col>
    </a-row>
    </a-form>
  </template>
  <script setup>
  import {onUnmounted, reactive, toRaw} from 'vue';
  import { Form } from 'ant-design-vue';
  import dayjs from 'dayjs';
  const useForm = Form.useForm;
  const labelCol = {
    span: 3,
  };
  const wrapperCol = {
    span: 20,
  
  };
  const props = defineProps({
    doSearch:Function,
    filters:Array
  })
  const state = reactive({
    expand:false,
  })
  const formState = reactive({
    equipmentCode:'',
    equipmentName:'',
    model:''
    });

  onUnmounted(()=> {
    Object.keys(formState).map(key => {
      formState[key] = null
    })
    Object.keys(state).map(key => {
      state[key] = null
    })
  })

  const { resetFields, validate, validateInfos } = useForm(formState);
  
  const doSearch = () =>{
    props.doSearch({equipmentCode:formState.equipmentCode,equipmentName:formState.equipmentName,model:formState.model})
  }
  
  
  </script>
  <style scoped lang="less">
  .ro-direct-search{
    background-color: #f7f8fa;
    padding: 14px 20px 12px;
    .ant-form-item{
      margin-bottom: 0px !important;
      font-family: MicrosoftYaHei;
      font-size: 13px;
      color: rgba(0,0,0,0.90);
      font-weight: 400;
    }
    .ant-input{
      height: 32px;
    }
    .ant-picker{
      width: 100%;
    }
    .ro-pending-quick-search{
      color: rgb(15, 86, 213);
      padding-left: 10px;
      white-space: nowrap;
      cursor: pointer;
    }
    :deep(.ant-form-item-label){
      width:86px !important;
      min-width:86px !important;
    }
    :deep(.ant-form-item-control){
      width: calc(100% - 86px);
    }
    :deep(.ant-col){
      padding-right: 8px;
    }
  }
  </style>