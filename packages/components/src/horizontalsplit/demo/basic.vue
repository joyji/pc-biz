<docs>
    ---
        order: 0
        title:
             zh-CN: 基本用法
             en-US: Basic 
    ---
            
    ## zh-CN
            
    水平拆分
    </docs>
<template>
    <component :is="renderHorizontalSplit" />
</template>
<script setup lang="jsx">
import { DataTable, HorizontalSplit } from '../../components';


const renderHorizontalSplit = () => {
    return (
        <div>
            <HorizontalSplit defaultSplitWidth={[20, 80]}>
                <div>水平拆分</div>
                <div>
                    <DataTable
                        demo
                        dataFormId="demo-BeanPersonList"
                        majorKey="id"
                    />
                </div>
            </HorizontalSplit>

        </div>
    )
}
</script>