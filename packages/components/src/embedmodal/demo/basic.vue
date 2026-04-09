<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
内置模态框
</docs>
<template>
    <component :is="renderEmbedModal"/>
</template>
<script setup lang="jsx">
import { DataTable,EmbedEditBlock ,DetailInfo,EmbedModal} from '../../components';
    const state = reactive({
      volist: null
    });
    const formReady=(volist)=>{
      state.volist=volist;
     state.volist.setColumnTemplate('name', () => {
    return (
        <EmbedModal 
            style={{width:'100px'}}
            dataTable={{
              demo:'demo',
              dataFormId: 'demo-BeanPersonList',
              params: {code: 'BeanPersonList'}
            }}
            modal={{
              title: langData.base.appframe.showCase.builtInButtonDialog,
   
            }}
        />
    )
  }, [{id: '01'}, {id: '02'}])


    }

    
    const  renderEmbedModal=()=>{
    return(
        <div>
            <DataTable
              demo
              dataFormId="demo-BeanPersonList"
              formReady={formReady}
              majorKey="id"
            />
            {/* <EditTable           
            demo
            dataFormId="demo-BeanPersonList"
            editMode={true}
            formReady={formReady}
            majorKey="id"

            /> */}
        </div>
    )
}
</script>