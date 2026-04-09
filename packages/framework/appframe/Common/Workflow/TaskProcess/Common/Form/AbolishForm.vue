<template>
    <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding: 12px 20px 0px 20px">
      <a-form-item label="作废原因" v-bind="validateInfos.comment">
        <!-- <a-textarea v-model:value="modelRef.comment" /> -->
        <text-area 
        style="max-height: 500px;" 
        v-model:value="modelRef.comment"
        :showCount="true"
        :placeholder="'请输入作废原因'"
        :customLength="2000"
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
    comment:String,
  })
  const modelRef = reactive({
    comment: props.comment,
  });
  const rulesRef = reactive({
    comment: [
      {
        required: false,
        message: '请输入作废原因',
      },
    ],
   
  });
  const { resetFields, validate, validateInfos } = useForm(modelRef, rulesRef, {
    onValidate: (...args) => {},
  });
  const onSubmit = () => {
    return new Promise((resolve,reject)=>{
        validate()
      .then(() => {
        resolve(toRaw(modelRef).comment)
      })
      .catch(err => {
        reject(err)
      });
    })
  };
  defineExpose({
    onSubmit
  })
  </script>