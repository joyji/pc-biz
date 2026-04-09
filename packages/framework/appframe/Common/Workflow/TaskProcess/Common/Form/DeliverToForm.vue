<template>
  <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding:12px 20px 0px 20px" class="delivertoform">
    <a-form-item label="转他人处理对象" v-bind="validateInfos.userName">
      <a-input v-model:value="formState.userName" :disabled="true">
        <template #addonAfter>
          <icon type="Icon-Form-SelectPopup-Nomal" @click="choose" />
        </template>
      </a-input>
    </a-form-item>
    <a-form-item label="审批意见 " v-bind="validateInfos.comment">
      <!-- <a-textarea v-model:value="modelRef.comment" /> -->
      <text-area style="max-height: 500px;" v-model:value="formState.comment" :showCount="true" :placeholder="'请输入审批意见'"
        :customLength="2000"></text-area>
    </a-form-item>
  </a-form>
</template>
<script setup>
import { onMounted, reactive, toRaw } from 'vue';
import { Form } from 'ant-design-vue';
import { TextArea, openModal, DataTable } from '@amix/components';
import TaskSelect from '../../../../../../appframe/Common/Workflow/WorkflowTaskProcessor/TaskSelect.vue';

const useForm = Form.useForm;
const labelCol = {
  span:6,
};
const wrapperCol = {
  span: 18,

};
const props = defineProps({
  comment: String,
  taskId: String,
})
let _this  = getCurrentInstance().proxy;
let insThis = {}
const formState = reactive({
  comment: props.comment,
  userName: '',
  userId: '',
});
const rulesRef = reactive({
  comment: [
    {
      required: false,
      message: '请输入审批意见',
    },
  ],
  userName: [
    {
      required: true,
      message: '请选择转他人处理对象',
    },
  ],
});
const { resetFields, validate, validateInfos } = useForm(formState, rulesRef, {
  onValidate: (...args) => { },
});
const formReady = (volist) => {
  insThis.volist = volist;
}
const choose = () => {
  openModal(h(DataTable, {
    dataFormId: 'workflow-WorkflowDeliverUsersList',
    selectionType: 'single',
    majorKey: 'id',
    formReady: formReady,
    contextPath:"workflow"
  }), {
    onOk: (modal, component, btn) => {
      let selectedRows = insThis.volist.getSelectedRows();
      formState.userId = selectedRows && selectedRows[0].id
      formState.userName = selectedRows && selectedRows[0].name
      modal.close()
    },
    defaultButton: true,
    title: '请选择转他人处理对象'
  })
}
const onSubmit = () => {
  return new Promise((resolve, reject) => {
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
.delivertoform{
  input{
    height: 32px;
  }
}
</style>