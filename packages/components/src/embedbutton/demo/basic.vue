<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
可嵌入按钮
</docs>
<template>
    <component :is="renderEmbedButton"/>
</template>
<script setup lang="jsx">
import { EmebedButton,DataTable } from '../../components';
    const state = reactive({
       volist: null
    });

    const formReady=(volist)=>{
        state.volist=volist;
        console.log(state.volist,'this.volist');
        state.volist.setColumnTemplate('name',(text,record,index)=>{
            return(
                <EmebedButton><Icon
                    type="Icon-Btn-Details"/>{text}</EmebedButton>
            )
        })

    }
    const  renderEmbedButton=()=>{
    return(
        <div>
         <DataTable           
            demo
            dataFormId="demo-BeanPersonList"
            formReady={formReady}
            />
        </div>
    )
}
</script>