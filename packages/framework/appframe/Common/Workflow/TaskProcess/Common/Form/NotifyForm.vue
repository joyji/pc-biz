<template>
  <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding:12px 20px 0px 20px" class="notifyform">
    <a-form-item label="传阅对象" v-bind="validateInfos.userNames">
      <a-input
      v-model:value="formState.userNames"
      :disabled="true">
      <template #addonAfter>
        <icon type="Icon-Form-SelectPopup-Nomal" @click="choose"/>
      </template>
      </a-input>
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
  </a-form>
</template>
<script setup>
import { onMounted, reactive, toRaw } from 'vue';
import { Form } from 'ant-design-vue';
import { TextArea,openModal} from '@amix/components';


import SelectModal from './SelectModal.vue';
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
})
let _this  = getCurrentInstance().proxy
const formState = reactive({
  comment: props.comment,
  userIds:'',
  userNames:''
});
const rulesRef = reactive({
  comment: [
    {
      required: false,
      message: '请输入审批意见',
    },
  ],
  userNames: [
    {
      required: true,
      message: '请选择传阅对象',
    },
  ],
});
const { resetFields, validate, validateInfos } = useForm(formState, rulesRef, {
  onValidate: (...args) => {},
});
const choose = () => {
  openModal(h(SelectModal,{
    dataFormId: 'workflow-WorkflowSolicitUsersList',
		params:{taskId:props.taskId},
    defaultSelectedRows:formState.userIds,
    contextPath:"workflow"
  }), {
    onOk: (modal,component,btn) =>{
      let selectedRows = component.getSelectedRows();
      
      formState.userNames = selectedRows.map(item=>item.title).join(';')
      formState.userIds = selectedRows.map(item=>item.key)
      modal.close()
    },
    defaultButton: true,
    title:'请选择传阅对象'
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
<style lang="less">
.notifyform{
  input{
    height: 32px;
  }
}
</style>