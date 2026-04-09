<template>
  <a-form label-align="left" class="ro-pending-search" style="padding: 12px 20px 10px 20px" >
    <a-row justify="space-between" style="text-align: center;" v-show="!state.expand">
      <a-col :span="6" v-bind="validateInfos.summary">
      <a-form-item label="流程描述">
      <a-input  v-model:value="formState.summary" placeholder="请输入流程描述"></a-input>
    </a-form-item>
      </a-col>
      <a-col :span="6"  v-bind="validateInfos.sponsor">
        <a-form-item label="发起人名称">
          <a-input  v-model:value="formState.sponsor" placeholder="请输入发起人名称"></a-input>
        </a-form-item>
      </a-col>
      <a-col :span="6"  v-bind="validateInfos.arrivalTime">
        <a-form-item label="任务到达时间">
          <a-date-picker  v-model:value="formState.arrivalTime" placeholder="请选择任务到达时间" :disabledDate="disabledDate"></a-date-picker>
        </a-form-item>
      </a-col>
      <a-col :span="6"  style="display: inline-flex; justify-content: flex-end; align-items: center;padding-right: 18px;">
      <Button type="secondary" @click="resetFields">重置</Button>
      <Button type="primary" style="margin:0 10px" @click="doSearch">搜索</Button>
      <div class="ro-pending-quick-search" @click="expandSearch">
      <span>高级搜索</span>
      <Icon :type="state.expand?'gy-pull-up':'gy-drop-down'" />
    </div>
      </a-col>
  </a-row>
  <a-row justify="space-between" style="text-align: center;" v-show="state.expand">
      <a-col :span="6" v-bind="validateInfos.summary">
      <a-form-item label="流程描述">
      <a-input  v-model:value="formState.summary" placeholder="请输入流程描述"></a-input>
    </a-form-item>
      </a-col>
      <a-col :span="6"  v-bind="validateInfos.sponsor">
        <a-form-item label="发起人名称">
          <a-input  v-model:value="formState.sponsor" placeholder="请输入发起人名称"></a-input>
        </a-form-item>
      </a-col>
      <a-col :span="6"  v-bind="validateInfos.arrivalTime">
        <a-form-item label="任务到达时间">
          <a-date-picker  v-model:value="formState.arrivalTime" placeholder="请选择任务到达时间" :disabledDate="disabledDate"></a-date-picker>
        </a-form-item>
      </a-col>
      <a-col :span="6"  v-bind="validateInfos.procName">
      <a-form-item label="流程名称">
        <a-input  v-model:value="formState.procName"  placeholder="请输入流程名称"></a-input>
      </a-form-item>
       </a-col>
  </a-row>
    <a-row v-show="state.expand" justify="space-between" style="text-align: center;padding: 10px 0px"> 
      <a-col :span="6" >
      <a-form-item label="项目经理" v-bind="validateInfos.projectManager">
      <a-input  v-model:value="formState.projectManager"  placeholder="请输入项目经理"></a-input>
    </a-form-item>
  </a-col>
      <a-col :span="6"  v-bind="validateInfos.creditManager">
    <a-form-item label="信审经办">
      <a-input  v-model:value="formState.creditManager"  placeholder="请输入信审经办"></a-input>
    </a-form-item>
  </a-col>
      <a-col :span="6"  v-bind="validateInfos.businessManager">
    <a-form-item label="商务经办">
      <a-input  v-model:value="formState.businessManager"  placeholder="请输入商务经办"></a-input>
    </a-form-item>
  </a-col>
     
  <a-col :span="6"  style="display: inline-flex; justify-content: flex-end; align-items: center;padding-right: 18px;">
      <Button type="secondary" @click="resetFields">重置</Button>
      <Button type="primary" style="margin:0 10px" @click="doSearch">搜索</Button>
      <div class="ro-pending-quick-search" @click="expandSearch">
      <span>高级搜索</span>
      <Icon :type="state.expand?'gy-pull-up':'gy-drop-down'" />
    </div>
      </a-col>
  </a-row>
 
  </a-form>
</template>
<script setup>
import { reactive, toRaw } from 'vue';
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
  doSearch:Function
})
const state = reactive({
  expand:false,
})
const formState = reactive({
  summary: '',
  sponsor:'',
  arrivalTime:'',
  projectManager:'',
  creditManager:'',
  businessManager:'',
  procName:''
  });


const { resetFields, validate, validateInfos } = useForm(formState);

const expandSearch = () =>{
state.expand = !state.expand
}
const disabledDate = (current) =>{
  return current &&current>=dayjs().endOf('day')
}
const doSearch = () =>{
  props.doSearch(toRaw({...formState,arrivalTime:formState.arrivalTime&&formState.arrivalTime.format('YYYY-MM-DD')}))
}

const refresh = () => {
  resetFields()
  doSearch()
}

defineExpose({
  refresh
})
</script>
<style scoped lang="less">
.ro-pending-search{
  .ant-form-item{
    margin-bottom: 0px !important;
    font-family: MicrosoftYaHei;
    font-size: 13px;
    color: rgba(0,0,0,0.90);
    font-weight: 400;
  }
  .ant-input{
    height: 28px;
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
    width:110px !important;
    min-width:110px !important;
  }
  :deep(.ant-form-item-control){
    width: calc(100% - 86px);
  }
  :deep(.ant-col){
    padding-right: 8px;
  }
}
</style>