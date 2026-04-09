<template>
    <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding: 12px 20px 0px 20px">
      <a-form-item label="省市区">
        <!-- <a-textarea v-model:value="modelRef.comment" /> -->
        <a-cascader
        v-model:value="modelRef.code"
        :options="props.options"
        :showSearch="true"
        placeholder="请选择省市区"
        :allowClear="true"
        :fieldNames="{label:'name',value:'code'}"
        :getPopupContainer="getPopupContainer"
        ></a-cascader>
      </a-form-item>
      <a-form-item label="详细地址">
        <!-- <a-textarea v-model:value="modelRef.comment" /> -->
        <text-area 
        style="max-height: 500px;" 
        v-model:value="modelRef.detailAddress"
        :showCount="true"
        :placeholder="'请输入详细地址'"
        :customLength="300"
        ></text-area>
      </a-form-item>
    </a-form>
  </template>
  <script setup>
  import { reactive, toRaw } from 'vue';
  import { Form } from 'ant-design-vue';
  import { TextArea } from '@amix/components';
  const useForm = Form.useForm;
  const labelCol = {
    span: 6,
  };
  const wrapperCol = {
    span: 18,
  };
  const props = defineProps({
    code:Array,
    detailAddress:String,
    options:Array
  })
  console.log(props);
  const modelRef = reactive({
    code: props.code,
    detailAddress:props.detailAddress
  });
  const rulesRef = reactive({
   
  });
  const { resetFields, validate, validateInfos } = useForm(modelRef, rulesRef, {
    onValidate: (...args) => {},
  });
  const getPopupContainer = (triggerNode) => {
    return document.body;
  }
  const onSubmit = () => {
    return toRaw(modelRef)
  };
  defineExpose({
    onSubmit
  })
  </script>