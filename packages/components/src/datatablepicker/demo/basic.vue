<docs>
---
    order: 0
    title:
         zh-CN: 基本用法
         en-US: Basic 
---
        
## zh-CN
        
列表选择器
</docs>
    <template>
            <component :is="renderDataTablePicker"/>
    </template>
    <script setup lang="jsx">
        import { DataTablePicker } from '../../components';
        const  renderDataTablePicker=()=>{
            return(
                <Text  suffix={ <DataTablePicker />}/>
            )
        }
    </script>
    