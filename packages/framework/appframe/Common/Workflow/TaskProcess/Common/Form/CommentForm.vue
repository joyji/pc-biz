<template>
    <a-form :label-col="labelCol" label-align="left" :wrapper-col="wrapperCol" style="padding:12px 20px 0px 20px">
      <a-form-item label="审批结论" v-bind="validateInfos.conclusion" v-if="props.conclusionVisible">
        <span v-if="props.disabled&&props.conclusion=='agree'">同意</span>
        <span v-else-if="props.disabled&&props.conclusion=='disagree'">不同意</span>
       <a-radio-group v-else v-model:value="formState.conclusion">
       <a-radio value="agree">同意</a-radio>
       <a-radio value="disagree">不同意</a-radio>
       </a-radio-group>
      </a-form-item>
      <a-form-item label="信审经办" v-bind="validateInfos.userName" v-if="props.approverVisible">
      <div class="pnlCommentFormApprover">
        <a-input v-model:value="formState.userName" :disabled="true">
          <template #addonAfter>
            <icon type="Icon-Form-SelectPopup-Nomal" @click="choose" />
          </template>
        </a-input>
        <a-button @click="clear" size="small" class="btnClearApprover">清空</a-button>
      </div>
      </a-form-item>
      <a-form-item :label="props.commentLabel" v-bind="validateInfos.comment">
        <text-area 
        style="max-height: 500px;" 
        v-model:value="formState.comment"
        :showCount="true"
        :placeholder="'请输入'+props.commentLabel"
        :customLength="2000"
        ></text-area>
      </a-form-item>
    </a-form>
</template>
<script setup>
  import { reactive, toRaw,ref } from 'vue';
  import { Form } from 'ant-design-vue';
  import { TextArea , openModal, DataTable } from '@amix/components';
  let insThis={};
  const useForm = Form.useForm;
  const labelCol = {
    span: 6,
  };
  const wrapperCol = {
    span: 18,

  };
  const props = defineProps({
    comment:String,
    conclusionVisible:{
      type:Boolean,
      default:true,
    },
    disabled:Boolean,
    conclusion:{
        type:String,
        default:"agree"
    },
    approverVisible:{
      type:Boolean,
      default:false,
    },
    objectId:{
      type:String,
    },
    objectType:{
      type:String,
    },
    userId:{
      type:String,
    },
    userName:{
      type:String,
    },
    commentLabel:{
      type:String,
      default:'审批意见'
    }
  })
  const formState = reactive({
    conclusion:props.conclusion,
    comment: props.comment,
    userName: props.userName,
    userId: props.userId
  });
  const rulesRef = reactive({
    conclusion:[
    {
        required: true,
        message: '请输入审批结论',
      },
    ],
    userName:[
    {
        required: false,
        message: '请选择信审经办',
      },
    ],
    comment: [
      {
        required:!props.conclusionVisible,
        message: '请输入'+props.commentLabel,
      },
    ],
   
  });
  const { resetFields, validate, validateInfos } = useForm(formState, rulesRef, {
    onValidate: (...args) => {},
  });
  const formReady = (volist) => {
    insThis.volist = volist;
  }
  const choose = () => {
    openModal(h(DataTable, {
      dataFormId: 'credit-creditReviewUserList',     
      selectionType: 'single',
      majorKey: 'id',
      formReady: formReady,
      params:{objectId:props.objectId,objectType:props.objectType},
      contextPath:"pre",
    }), {
      onOk: (modal, component, btn) => {
        let selectedRows = insThis.volist.getSelectedRows();
        formState.userId = selectedRows && selectedRows[0].id
        formState.userName = selectedRows && selectedRows[0].name
        modal.close()
      },
      defaultButton: true,
      title: '请选择信审经办'
    })
  }

  const clear = () => {
    formState.userId=''
    formState.userName=''
  }
  const isCommitting=ref(false);
  const onSubmit = () => {
    if(isCommitting.value) return;

    isCommitting.value=true;
    return new Promise((resolve,reject)=>{
        validate()
      .then(() => {
        isCommitting.value=false;
        resolve(toRaw(formState))
      })
      .catch(err => {
        isCommitting.value=false;
        reject(err)
      });
    })
  };
  defineExpose({
    onSubmit
  })
</script>
 <style lang="less" scoped>
.pnlCommentFormApprover{
  display: flex;
  align-items: center;
  .btnClearApprover{
    height: 29px;
    margin-left: 5px;
  }
}
</style>