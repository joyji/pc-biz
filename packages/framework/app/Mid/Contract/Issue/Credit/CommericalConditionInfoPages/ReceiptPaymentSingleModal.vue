<template>
  <div style="padding:10px 20px 0px 20px ">
    <Form
      :model="state"
      :label-col="labelCol"
      :wrapper-col="wrapperCol"
      labelAlign="left"
      ref="formRef"
    >
      <FormItem label="付款前提（默认）：">
        <Input v-model:value="state.param.paymentTermsDefault" readOnly="true" />
      </FormItem>
      <FormItem label="付款前提（补充）：" name="signOrder">
        <Input v-model:value="state.param.paymentTermsExtra" />
      </FormItem>
    </Form>
  </div>
</template>

<script setup>
// 电签-自定义上传组件
import {onUnmounted, reactive, useAttrs} from "vue";
import { cache } from "@amix/tools";
import { Input, Upload, rest } from "@amix/components";
import { UploadOutlined } from "@ant-design/icons-vue";

import config from "@/lib/config";

let _this  = getCurrentInstance().proxy;

const formRef = ref(null);

const attrs = useAttrs();
const labelCol = { span:6};
const wrapperCol = { span: 20 };

const props = defineProps({
  param: {
    type: Object,
    require: true,
  },
});

const state = reactive({
  ...props,
});

onUnmounted(() =>{
  formRef.value = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

defineExpose({
  ...state,
});
</script>
<style lang="less"></style>
