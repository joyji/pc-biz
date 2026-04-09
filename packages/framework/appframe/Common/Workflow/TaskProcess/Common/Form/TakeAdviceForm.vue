<template>
  <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding:12px 20px 0px 20px" class="taskdeviceform">
    <a-form-item label="征求他人意见对象" v-bind="validateInfos.userNames">
      <a-input
      v-model:value="formState.userNames"
      placeholder="请选择"
      :disabled="true"
      >
      <template #addonAfter>
        <icon type="Icon-Form-SelectPopup-Nomal" @click="choose"/>
      </template>
      </a-input>
    </a-form-item>
    <a-form-item label="审批意见 " v-bind="validateInfos.comment">
      <text-area 
      style="max-height: 500px;" 
      v-model:value="formState.comment"
      :showCount="true"
      placeholder="请输入审批意见"
      :customLength="2000"
      ></text-area>
    </a-form-item>
  </a-form>
</template>
<script setup>
import { onMounted, reactive, toRaw } from 'vue';
import { Form } from 'ant-design-vue';
import { TextArea,openModal,SelectModal} from '@amix/components';


// import SelectModal from './SelectModal.vue';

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
      message: '请选择征求他人意见对象',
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
    defaultSelectedRows:formState.userIds
  }), {
    onOk: (modal,component,btn) =>{
      let selectedRows = component.getSelectedRows();
      
      formState.userNames = selectedRows.map(item=>item.name).join(';')
      formState.userIds = selectedRows.map(item=>item.id)
      modal.close()
    },
    defaultButton: true,
    title:'请选择征求他人意见对象'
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
.taskdeviceform{
  input{
    height: 32px;
  }
}
</style>