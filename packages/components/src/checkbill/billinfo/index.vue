<template>    
   <a-form :labelCol="labelCol" :model="state.info">
       <a-row :gutter="24">
           <a-col :span="12">
               <a-form-item label="发票号码" name="invoiceNumber">
                   <a-input  disabled="true" v-model:value="state.info.invoiceNumber"  style="border: none;background:transparent;"/>
               </a-form-item>
          </a-col>
       </a-row>
       
        <a-row :gutter="24">
           <a-col :span="12">
               <a-form-item label="发票类型" name="invoiceType">
                   <a-input disabled="true" v-model:value="state.info.invoiceType" :suffix="getStatusIcon('invoiceType')">
                   </a-input>
               </a-form-item>
           </a-col>

           <a-col :span="12">
               <a-form-item label="税率" name="taxRate">
                   <a-input disabled="true" v-model:value="state.info.taxRate" :suffix="getStatusIcon('taxRate')">
                   </a-input>
               </a-form-item>
           </a-col>
       </a-row>          

        <a-row :gutter="24">
           <a-col :span="12">
               <a-form-item label="购买方" name="buyer">
                   <a-input disabled="true" v-model:value="state.info.buyer" :suffix="getStatusIcon('buyer')">
                   </a-input>
               </a-form-item>
           </a-col>

           <a-col :span="12">
               <a-form-item label="购买方纳税人识别号" name="buyerTaxId">
               <a-input disabled="true" v-model:value="state.info.buyerTaxId" :suffix="getStatusIcon('buyerTaxId')"/>
               </a-form-item>
           </a-col>
       </a-row>          

       <a-row :gutter="24">
           <a-col :span="12">
               <a-form-item label="购买方地址电话" name="buyerAddress">
                   <a-input disabled="true"  v-model:value="state.info.buyerAddress" :suffix="getStatusIcon('buyerAddress')">
                   </a-input>
               </a-form-item>
           </a-col>

           <a-col :span="12">
               <a-form-item label="购买方开户行及账号"  name="buyerBank">
               <a-input disabled="true" v-model:value="state.info.buyerBank" :suffix="getStatusIcon('buyerBank')"/>
               </a-form-item>
           </a-col>
       </a-row>       

        <a-row :gutter="24">
           <a-col :span="12">
               <a-form-item label="销售方" name="seller">
                   <a-input disabled="true" v-model:value="state.info.seller" :suffix="getStatusIcon('seller')">
                   </a-input>
               </a-form-item>
           </a-col>

           <a-col :span="12">
               <a-form-item label="销售方纳税人识别号"  name="sellerTaxId">
                   <a-input disabled="true" v-model:value="state.info.sellerTaxId" :suffix="getStatusIcon('sellerTaxId')"/>
               </a-form-item>
           </a-col>
       </a-row>         
   </a-form>   
</template>
<script setup lang="jsx">
import { ref } from 'vue';
import { CheckCircleOutlined, CloseCircleOutlined } from '@ant-design/icons-vue'
const props=defineProps({
    info:{
        type:Object,
        required:true
    },
    validateStatus:{
        type:Object,
        required:true
    }
})
const state = reactive({...props})

const labelCol={style:{width:'150px',paddingRight:'12px'}};

const getStatusIcon = (field) => {
   return state.validateStatus[field] ? <CheckCircleOutlined style="color: green;" /> : <CloseCircleOutlined style="color: red;" />;
}


</script> 