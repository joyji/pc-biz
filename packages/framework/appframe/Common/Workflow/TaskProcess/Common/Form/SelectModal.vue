<template>
    <div class="ro-takeadvice-modal">
        <div class="ro-takeadvice-unselect">
            <div class="ro-takeadvice-header">待选择人员</div>
            <a-input v-model:value="state.searchValue" class="ro-takeadvice-search">
                <template #suffix>
                    <search-outlined/>
                </template>
                
                </a-input>
            <div class="ro-takeadvice-unselect-content">
                <a-spin :spinning="state.loading" tip="加载中">
                    <a-tree
                    checkable
                    :tree-data="state.dataSource"
                    v-model:checkedKeys="state.checkedKeys"
                    >
                    <template #title="{title}">
                        <span v-if="state.searchValue&&title.includes(state.searchValue)">
                            <span>{{ title.substring(0,title.indexOf(state.searchValue)) }}</span>
                            <span  style="color:#F53F3F">{{ state.searchValue }}</span>
                            <span>{{ title.substring(title.indexOf(state.searchValue)+state.searchValue.length) }}</span>
                        </span>
                        <span v-else>{{ title }}</span>
                </template>
                </a-tree>
            </a-spin>
                </div>
        </div>
        <div class="ro-takeadvice-select">
            <div class="ro-takeadvice-header">已选择人员</div>
            <div class="ro-takeadvice-select-content">
               <div v-for="(item,index) in state.checkedNodes" :key="item.key">
                <div :class="['ro-takeadvice-select-item',index%2===0?'ro-takeadvice-select-item-double':'ro-takeadvice-select-item-single']">
                    <div class="ro-takeadvice-select-item-name">{{ item.data.name }}</div>
                    <close-outlined class="ro-takeadvice-select-item-close" @click="()=>cancelSelect(item.key)"/>
                </div>
            </div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { onMounted, watch } from 'vue';

import { SearchOutlined ,CloseOutlined} from '@ant-design/icons-vue';
import { assistTool } from '@amix/components';
import { accAdd } from '@/lib/numberopt';

const props = defineProps({
 dataFormId:String,
 params:Object,
 defaultSelectedRows:Array
})
console.log(props)
let _this  = getCurrentInstance().proxy
let insThis = {}
const state = reactive({
 dataSource:[],
 loading:true,
 searchValue:'',
 checkedKeys:[],
 checkedNodes:[],
});

onMounted(()=>{
    _this.$rest.post(`/dataform/data/list/${props.dataFormId}/${assistTool.serializeParam(props.params)||'1=1'}/1=1/0-0`).then(res=>{
        let dateSource = res.body.dataList.map(item=>{
            return {
                title:item.name,
                key:item.id,
                data:item
            }
        }).filter(item=>item.key!==_this.$cache.getUser().id)
        state.dataSource = dateSource;
        insThis.dataSource = dateSource;
        state.loading =false
        state.checkedKeys=props.defaultSelectedRows
        state.checkedNodes = insThis.dataSource.filter(item=>props.defaultSelectedRows.includes(item.key))
    })
})

watch(()=>state.searchValue,(value)=>{

    let dataSource = insThis.dataSource.filter(item=>item.title.includes(value))
    state.dataSource = dataSource;
},{
    deep:true
})

watch(()=>state.checkedKeys,(checkedKeys)=>{
    state.checkedNodes = insThis.dataSource.filter(item=>checkedKeys.includes(item.key)).reduce((arr,cur)=>{
        let existItem = arr.find(item=>item.id===cur.id)
            if(!existItem){
                arr.push(cur)
            }
            return arr;
        
    },[])
},{
deep:true
})


const cancelSelect = (key) =>{
    state.checkedKeys.splice(state.checkedKeys.indexOf(key),1)
}
defineExpose({
    getSelectedRows:()=>toRaw(state.checkedNodes)
})
</script>
<style lang="less">
.ro-takeadvice-modal {
    display: flex;
    height: 500px;
    .ro-takeadvice-header{
        height: 47px;
        font-family: "Microsoft YaHei", "Segoe UI", Arial, "Pingfang SC", sans-serif;
        font-size: 13px;
        color: rgba(0,0,0,0.90);
        letter-spacing: 0;
        line-height: 47px;
        padding-left: 20px;
        font-weight: 700;
        border-bottom: 1px solid #DCDCDC;
    }
    .ro-takeadvice-search{
        width: 90%;
        margin: 10px 5%;
        height: 32px;
    }
    .ro-takeadvice-unselect {
        width: 40%;
        border: 1px solid #DCDCDC;
        border-radius: 3px;
        &-content{
        height: calc(100% - 110px);
        overflow-y: auto;
        }
    }
    .ro-takeadvice-select {
        width: 55%;
        margin-left: 20px;
        border: 1px solid #DCDCDC;
        border-radius: 3px;
        &-content{
        height: calc(100% - 47px);
        overflow-y: auto;
        }
        &-item{
            display: flex;
            justify-content: space-between;
            border-bottom: 1px solid #DCDCDC;
            height: 40px;
            padding: 5px 20px;
            align-items: center;
            &-name{
                font-family:  "Microsoft YaHei", "Segoe UI", Arial, "Pingfang SC", sans-serif;
                font-size: 13px;
                color: rgba(0,0,0,0.90);
                letter-spacing: 0;
                line-height: 22px;
                font-weight: 400;
                cursor: default;
            }
            &-single{
                background-color: #F3F3F3;
            }
            &-double{
                background-color: #FFFFFF;

            }
            &-close{
                cursor: pointer;
                color: #C9CDD4;
            }
        }
    }
    
    
}
</style>