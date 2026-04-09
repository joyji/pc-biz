<template>
    <div>
        <Form :model="state" :label-col="labelCol" :wrapper-col="wrapperCol" labelAlign="left" ref="formRef"
            :rules="rules">
            <FormItem label="审批结论：">
                <Input v-model:value="state.applyResult" style="width: 200px;"></Input>
            </FormItem>
            <FormItem label="操作标记：" name="applyOptionMark">
                <a-select v-model:value="state.applyOptionMark" style="width: 200px;">
                    <template v-if="props.type === 'submit'">
                        <a-select-option value="无问题">无问题</a-select-option>
                    </template>
                    <template v-if="props.type === 'back'">
                        <a-select-option value="资质文件不清晰不完整">资质文件不清晰不完整</a-select-option>
                        <a-select-option value="系统信息错误">系统信息错误</a-select-option>
                        <a-select-option value="合同文本错误">合同文本错误</a-select-option>
                    </template>
                </a-select>
            </FormItem>
            <FormItem label="审批意见">
                <Input v-model:value="state.applyComment" style="width: 300px;"></Input>
            </FormItem>
        </Form>
    </div>
</template>

<script setup>
import {onUnmounted, reactive} from 'vue';
import { Input } from '@amix/components';

let _this  = getCurrentInstance().proxy;
const props = defineProps({
    type: {
        type: String,
        default: 'submit'
    }
})
const state = reactive({
    //审批结论
    applyResult: '',
    //操作标记
    applyOptionMark: props.type === 'submit' ? '无问题' : '',
    //审批意见
    applyComment: '',
})
const formRef = ref(null);
const labelCol = { style: { width: '90px' } };
const wrapperCol = { span: 14 };
let rules = {
    applyResult: [
        { require: true, trigger: 'change' }
    ],
    applyOptionMark: [
        { require: true, trigger: 'change' }
    ],
    applyComment: [
        { require: true, trigger: 'change' }
    ],
}

onUnmounted(() =>{
  Object.keys(state).map(key => {
    state[key] = null
  })
  formRef.value = null
  rules = null
})
defineExpose({
    data: { ...state },
})

</script>
<style lang="less"></style>