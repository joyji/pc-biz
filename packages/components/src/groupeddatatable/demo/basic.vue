<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
分组表格
</docs>
<template>
    <component :is="renderEmbedEditBlock"/>
</template>
<script setup lang="jsx">
import { DataTable,Fieldset ,GroupDataTable} from '../../components';
    

   const state=reactive({
    volist:null
   })

    const formReady=(volist)=>{
       state.volist=volist
    }
    const formatGroupName=(voList, dataList, subList)=>{
        let groupName = langData.base.appframe.showCase.noGroup;
        console.log(groupName,'groupName');
        console.log(subList,'subList');
        const gender = subList[0].gender
        const dicts = state.volist.getColumnDict('gender');
        for (let i = 0; i < dicts.length; i++) {
        const item = dicts[i]
        if (item.code === gender) {
          groupName = item.name
        }
        }
        let groupHeader = <span>{langData.base.appframe.showCase.noGroup}</span>
        if (groupName) {
           groupHeader = <span>{groupName}<i style={{color: '#F00'}}>({subList.length})</i></span>
        }
        return groupHeader
    }
    
    const  renderEmbedEditBlock=()=>{
    return(
        <div>
            <GroupDataTable
              demo
              dataFormId="demo-PersonListFile"
              params={{code: 'BeanPersonList'}}
              formReady={formReady}
              groupIdField={'gender'}  
              groupName={formatGroupName}
              defaultOpenAllKeys={true}
              closePagination={true}
              pageSize={999}
      />
        </div>
    )
}
</script>