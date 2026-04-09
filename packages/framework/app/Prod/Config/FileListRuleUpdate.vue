<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { DataTable, DetailInfo, Icon } from '@amix/components';
import { LeftSquareOutlined, RightSquareOutlined } from '@ant-design/icons-vue';


const _this = getCurrentInstance().proxy;
const props = defineProps({
    productId:String,
    groupCode:String,
    doclistCode:String,
    ruleType:String
});
console.log(props)
const state = reactive({
    selectRow:[],
    ready:false,
});
const prodFileRuleConfigFileSelectFormReady = (volist) =>{
    _this.unSelectList = volist;
}
const prodFileRuleConfigFileSelectDataReady= (volist) =>{
    debugger
    _this.unSelectList.removeRows(_this.selectList.getData())
}
const prodFileRuleTypeFormReady = (voinfo) =>{
    _this.prodFileRuleTypeInfo = voinfo;
}
const SelectedFormReady= (volist) =>{
    _this.selectList = volist
}
const SelectedDataReady = ()=>{
    state.ready = true
}
const onSelectRow = (keys,rows)=>{
// state.selectRow = rows
}
const save = () => {
    return new Promise((resolve,reject)=>{
    _this.prodFileRuleTypeInfo.validate((err)=>{
        if(err){
            return ;
        }
        if (_this.selectList.getData() < 1) {
            _this.$Message.warn('请至少选择一条 ');
            return ;
         }
        _this.selectList.saveData( _this.selectList.getData().map(item=>{
            return {...item,productId: props.productId,ruleType:_this.prodFileRuleTypeInfo.getValue('ruleType')}
        })).then(res=>{
            resolve(res)
        }).catch(e=>{
            reject(e)
        })
    })
})

    // return Promise.all([_this.selectList.saveData()])
}
const chooseRule = () =>{
    let selectedRows=_this.unSelectList.getSelectedRows();
    _this.unSelectList.removeRows(selectedRows)
    _this.selectList.addRows(selectedRows);    
    _this.unSelectList.clearSelectRows()
}
const unChooseRule = () =>{
    let unChooseRows=_this.selectList.getSelectedRows();
    _this.unSelectList.addRows(unChooseRows);
    _this.selectList.removeRows(unChooseRows)
    _this.selectList.clearSelectRows();

}
const render = () => {
    return (
        <div class='ro-prod-file-list-rule'>
            <div class='ro-prod-file-list-rule-unselect'>
                <div>待选文件列表</div>
               {state.ready&& <DataTable
                    dataFormId="common-ProdFileRuleConfigFileSelectList"
                    contextPath={'config'}
                    selectionType={'multiple'}
                    formReady={prodFileRuleConfigFileSelectFormReady}
                    dataReady={prodFileRuleConfigFileSelectDataReady}
                    onSelectRow={onSelectRow}
                    scroll={{y:500}}
                    majorKey={'itemCode'}
                    pageSize={0}

                />}
            </div>
            <div class='ro-prod-file-list-rule-option'>
                <RightSquareOutlined class='ro-prod-file-list-rule-option-right' onClick={chooseRule}/>
                <LeftSquareOutlined class='ro-prod-file-list-rule-option-left' onClick={unChooseRule}/>
            </div>
            <div class='ro-prod-file-list-rule-select'>
                <div class='ro-prod-file-list-rule-select-header'>
                    <Icon type='Icon-Table-Info-Nomal' class='ro-prod-file-list-rule-select-header-icon' />
                    <div class='ro-prod-file-list-rule-select-header-tip'>请先查询再选择规则类型并勾选文件</div>
                </div>
                <DetailInfo
                    contextPath={'prod'}
                    dataFormId="product-ProdFileRuleType"
                    params={{productId:props.productId,groupCode:props.groupCode,doclistCode:props.doclistCode,ruleType:props.ruleType}}
                    formReady={prodFileRuleTypeFormReady}
                />
                <div>已选文件列表</div>
                <DataTable
                    contextPath={'prod'}
                    dataFormId="product-ProdFileRuleConfigFileSelectedListUpdate"
                    params={{productId:props.productId,groupCode:props.groupCode,doclistCode:props.doclistCode,ruleType:props.ruleType}}
                    formReady={SelectedFormReady}
                    dataReady={SelectedDataReady}
                    selectionType={'multiple'}
                    pageSize={0}
                    majorKey={'itemCode'}
                    scroll={{y:400}}

                />
            </div>

        </div>
    )
}
defineExpose({
    save
})

</script>
<style lang='less'>

</style>
 