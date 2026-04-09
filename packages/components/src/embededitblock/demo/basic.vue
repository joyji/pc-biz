<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
模态多选文本框
</docs>
<template>
    <component :is="renderEmbedEditBlock"/>
</template>
<script setup lang="jsx">
import { DataTable,EmbedEditBlock ,DetailInfo} from '../../components';
import infoData from './infoData'
    const state = reactive({
      voInfo: null
    });
    const formReady=(voInfo)=>{
      console.log(voInfo,'voInfo');
      state.voInfo=voInfo
      state.voInfo.setItemTemplate('name', () => {
    return (
        <EmbedEditBlock
            dataTable={{
              demo:'demo',
              dataFormId:'demo-BeanPersonList',
              pageSize: 10,
              selectionType: 'multiple',
              majorKey: 'id'
            }}
            modal={{
              title: langData.base.appframe.showCase.addAdministrator
            }}
            majorKey='id'
            name='name'
        />
    )
  })

    }

    
    const  renderEmbedEditBlock=()=>{
    return(
        <div>
            <DetailInfo
              data={infoData}
              formReady={formReady}
            />
        </div>
    )
}
</script>