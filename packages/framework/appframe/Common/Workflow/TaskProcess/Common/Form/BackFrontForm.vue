<template>
    <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding:12px 20px 0px 20px">
      <a-form-item label="审批结论 " v-bind="validateInfos.conclusion">
        <!-- <a-textarea v-model:value="modelRef.comment" /> -->
        <span>请审改</span>
      </a-form-item>
      <a-form-item label="审批意见 " v-bind="validateInfos.comment">
        <!-- <a-textarea v-model:value="modelRef.comment" /> -->
        <text-area 
        style="max-height: 500px;" 
        v-model:value="formState.comment"
        :showCount="true"
        :placeholder="'请输入审批意见'"
        :customLength="2000"
        ></text-area>
      </a-form-item>
      <a-form-item label="退回节点" v-bind="validateInfos.activityName">
        <a-input
        v-model:value="formState.activityName"
        :disabled="true">
        <template #addonAfter>
          <icon type="Icon-Form-SelectPopup-Nomal" @click="chooseactivityName"/>
        </template>
        </a-input>
      </a-form-item>
      <a-form-item label="退回后返回类型" v-bind="validateInfos.backfrontType">
        <a-radio-group v-model:value="formState.backfrontType" :disabled="props.backFrontBySteps">
        <a-radio :value="1">逐级返回</a-radio>
        <a-radio :value="2">直接返回</a-radio>
        </a-radio-group>
      </a-form-item>
    </a-form>
  </template>
  <script setup>
  import { onMounted, reactive, toRaw } from 'vue';
  import { Form } from 'ant-design-vue';
  import { TextArea,openModal} from '@amix/components';
  import TaskSelect from '../../../../../../appframe/Common/Workflow/WorkflowTaskProcessor/TaskSelect.vue';

  const useForm = Form.useForm;
  const labelCol = {
    span: 6,
  };
  const wrapperCol = {
    span: 18,

  };
  const props = defineProps({
    comment:String,
    taskId:String,
    procInstId:String,
    activityId:String,
    backFrontBySteps:Boolean
  })
  let _this  = getCurrentInstance().proxy
  const formState = reactive({
    comment: props.comment,
    backfrontType:1,
    activityName:'',
    conclusion:'revise',
  });
  const rulesRef = reactive({
    comment: [
      {
        required: false,
        message: '请输入退回原因',
      },
    ],
    activityName:[
    {
        required: true,
        message: '请选择退回节点',
      },
    ],
    backfrontType: [
      {
        required: true,
        message: '请选择退回后返回类型',
      },
    ],
  });
  const { resetFields, validate, validateInfos } = useForm(formState, rulesRef, {
    onValidate: (...args) => {},
  });
   const chooseactivityName = () => {
     openModal(h(TaskSelect,{
       taskId:props.taskId,
       autoConfig:true,
       procInstId:props.procInstId
     }), {
       onOk: (modal,component,btn) =>{
         let selectedRow = component.getSelectedRow();
         formState.activityName = selectedRow.taskName
         formState.activityId = selectedRow.taskKey
         modal.close()
       },
       defaultButton: true,
       title:'请选择退回节点'
     })
   }
  const onSubmit = () => {
    return new Promise((resolve,reject)=>{
        validate()
      .then(() => {
        resolve(toRaw(formState))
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