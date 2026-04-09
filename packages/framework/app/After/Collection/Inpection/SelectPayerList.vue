<template> 
    <div class="pnlSelectPayerList">
    <div class="pnlbox">        
        <DataTable 
            dataFormId="inpection-CollApplySelectPayerList"
            :formReady="formReady"
            :dataReady="dataReady"
            majorKey='repaymentCustId'
            contextPath="after"
            selectionType = "multiple"
            :rowOnClick="rowClick"
            :pageSize="15"
            :autoScroll="false"
            :disableAutoScroll="true"
            :canSelect="true"
            :onSelectAll="selectAllClick"
            :params="{}"
        > 
        </DataTable>
         <div class="payer-select">
            <div class="payer-select-header">已选还款主体</div>
            <div class="payer-select-content">
                <div v-for="(item,index) in state.selectedList" :key="item.repaymentCustId" :class="['payer-select-item',index%2===0?'double':'single']">
                    <div class="name">{{ item.repaymentCustName }}</div>
                    <close-outlined class="close" @click="()=>cancelSelect(item.repaymentCustId)"/>
                </div>
            </div>
        </div> 
    </div>
       
    </div>
</template>

<script lang="jsx" setup>
import { DataTable } from '@amix/components'
import { render } from 'less'
import { SearchOutlined ,CloseOutlined} from '@ant-design/icons-vue';

let _this = getCurrentInstance().proxy

const props = defineProps(['selectedKeys','selectedRows'])

const state = reactive({
    isFirstLoad:true,
    selectedKeys:[],
    selectedList:[]
})

const formReady = (voList) => {
    _this.voList = voList
}

const dataReady = (voList) => {
    _this.voList = voList
    //首次加载时，使用props 中的数据初始化列表选中状态
     if(state.isFirstLoad){
        state.isFirstLoad=false;
        //设置列表选中状态
        if (props.selectedKeys && props.selectedKeys.length > 0) {
            _this.voList.setSelectedRows(props.selectedKeys);
        }
        //将选中行初始化到state.selectedList
        if(props.selectedRows && props.selectedRows.length>0){
            state.selectedList=props.selectedRows;
        }
     }
     else{
        //搜索的时候，使用上次选中额数据来设置列表选中状态
        if (state.selectedList && state.selectedList.length > 0) {
            state.selectedKeys=state.selectedList.map(item=>item.repaymentCustId);
            _this.voList.setSelectedRows( state.selectedKeys);
        }
    }
    _this.voList.setColumnWidth(["repaymentCustName"],"260px")
};

const tableRefresh = () => {
    _this.voList.refresh()
}


const getSelectedRows = () => {
    return state.selectedList;
}
const clearSelectedRows = () => {
    state.selectedList=[]
    state.selectedKeys=[]
    _this.voList.setSelectedRows(state.selectedKeys);
}
//全选 或 取消全选
const selectAllClick = (selected,selectedRows,changeRows) => {
    debugger 
    //全选操作
    if(selected){
        changeRows.forEach(row => {
            if(state.selectedList.findIndex(it=>it.repaymentCustId==row.repaymentCustId)==-1){
                state.selectedList.push(row);
            }
        });
    }
    else{
         changeRows.forEach(row => {
            state.selectedList= state.selectedList.filter(it=>it.repaymentCustId!=row.repaymentCustId);            
        });
    }
    state.selectedKeys= state.selectedList.map(it=>it.repaymentCustId)
    nextTick(()=>{
        _this.voList.setSelectedRows(state.selectedKeys);
    })
}

const rowClick = (record) => {
    if(state.selectedList.findIndex(selItem=>selItem.repaymentCustId == record.repaymentCustId)==-1){
        state.selectedList.push(record);
    }
    else{
        state.selectedList= state.selectedList.filter(it=>it.repaymentCustId!=record.repaymentCustId);
    }
    state.selectedKeys= state.selectedList.map(it=>it.repaymentCustId)
    nextTick(()=>{
        _this.voList.setSelectedRows(state.selectedKeys);
    })
}

const cancelSelect = (repaymentCustId) => {
     state.selectedList= state.selectedList.filter(it=>it.repaymentCustId!=repaymentCustId);
     state.selectedKeys= state.selectedList.map(it=>it.repaymentCustId)
      _this.voList.setSelectedRows(state.selectedKeys);
}

defineExpose({
    getSelectedRows,
    clearSelectedRows
})

</script>
<style lang='less' scoped>
.pnlSelectPayerList{ 
    .pnlbox{
        display: flex;
        align-items:flex-start;
        justify-content: space-between;
        width: 100%; 
        .payer-select{
            width: 100%; 

            &-header{
                height: 32px;
                line-height: 32px;
                padding: 0 16px;
                font-size: 12px;
                color: rgba(0,0,0,0.65);
                letter-spacing: 0;
                background-color: #F3F3F3;
            }

            &-content{
                border: 1px solid #E8E8E8;
                .payer-select-item{
                    display: flex;
                    align-items: center;    
                    padding: 6px 16px;                
                }
                 .name{
                        font-size: 13px;
                        color: rgba(0,0,0,0.90);
                        letter-spacing: 0;
                        line-height: 22px;
                        font-weight: 400;
                        cursor: default;
                        padding-right: 12px;
                    }
                    .single{
                        background-color: #F3F3F3;
                    }
                    .double{
                        background-color: #FFFFFF;

                    }
                    .close{
                        cursor: pointer;
                        color: #C9CDD4;
                    }
            }
        }
    }
}

</style>