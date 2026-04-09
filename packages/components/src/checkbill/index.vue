<template> 
      <div class="step">
        <div class="sTitle">
            <span class="txt">合同租赁物信息</span>
        </div>      
        <div class="content">
            <!--contractLease：合同租赁物信息列表插槽 -->
            <slot name="contractlease"></slot>
        </div>
      </div>

      <div class="step">
        <div class="sTitle">
            <span class="txt">发票信息</span>
        </div>      
        <div class="content">           
           <!--billInfo：发票信息表单插槽 -->
            <slot name="billInfo"></slot>
            <!--checkresultlist：校验结果列表插槽 -->
            <slot name="checkresultlist"></slot> 
        </div>
      </div>
</template>
<script setup>

const COMPONENT_NAME = 'RoCheckBill'
defineOptions({
  name: COMPONENT_NAME,
})

</script>

<style lang="less" scoped>
    .ro-modal-com{
        overflow-x: hidden !important;

        .ant-form-item-label label{
            padding-right: 12px;
        }
    }
    .content {
        padding-top: 10px;
        border-top: 1px solid #E5E6EB;
        overflow-x: hidden;
    }

    .sTitle {
        font-weight: bold;
        display: flex;
        align-items: center;
        margin: 10px 0;     

        &:before {
        content: '';
        width: 4px;
        height: 24px;
        display: block;
        background-color: #0E42D2;
        margin-right: 8px;
    }

        .txt{ margin-right: 12px;} 
    }

</style>