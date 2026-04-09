<template>
    <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { onMounted } from 'vue';
import { flatToTree, removeLevelMore, removeSurround } from '@/lib/menutransform'
import { Tree, Checkbox, Input, Spin } from 'ant-design-vue';
import { TopFixed } from '@amix/components';
const TreeNode = Tree.TreeNode
const _this = getCurrentInstance().proxy;
const props = defineProps({
    roleId: String,
    roleCode: String,
    readOnly:Boolean,
})
const state = reactive({
    menuList: []
});
onMounted(() => {
   genData()
})
const genData = () =>{
    _this.$rest.post(`/dataform/data/list/system-MenuPermissionList/roleId=${props.roleId};roleCode=${props.roleCode};type=${'Menu'}/1=1/0-0`).then(res => {
        const childData = removeLevelMore(flatToTree(res.body.dataList).data)
        const menuList = removeSurround(childData)
        state.menuList = menuList;
        _this.menuList = menuList;
    })
}
const check = (e, record) => {
    record.enabled = e.target.checked ? 'Y' : ''
}
const renderButtonList = (record) => {
    let options = record.pageItemDTO
    return (
        <div class={'ro-permission-list'}>
            <div class={'ro-permission-name'}>{record.pageName}</div>
            <div class={'ro-permission-buttonList'} onClick={e=>e.stopPropagation()}>
                {options.filter(item => item.itemType === 'Button').length>0&&<div><strong>按钮:</strong>&nbsp;
                {options.filter(item => item.itemType === 'Button').map(item => {
                    return <Checkbox disabled={props.readOnly}value={item.itemCode} checked={item.enabled == 'Y'} onChange={(e) => check(e, item)}>{item.itemName}</Checkbox>
                })}
            </div>}
            {options.filter(item => item.itemType === 'Link').length>0&&
            <div><strong>超链接:</strong>&nbsp;
                {options.filter(item => item.itemType === 'Link').map(item => {
                    return <Checkbox disabled={props.readOnly}value={item.itemCode} checked={item.enabled == 'Y'} onChange={(e) => check(e, item)}>{item.itemName}</Checkbox>
                })}
            </div>
        }
        {options.filter(item => item.itemType === 'Diy').length>0&&
            <div><strong>自定义:</strong>&nbsp;
                {options.filter(item => item.itemType === 'Diy').map(item => {
                    return <Checkbox disabled={props.readOnly}value={item.itemCode} checked={item.enabled == 'Y'} onChange={(e) => check(e, item)}>{item.itemName}</Checkbox>
                })}
            </div>
        }
                {/* <Checkbox.Group options={options} onChange={(e)=>check(e,record)} value={options.filter(item=>item.enabled==="Y").map(item=>item.value)}></Checkbox.Group> */}
            </div>
        </div>
    )
}
const renderTreeNode = (data) => {
    return data.map(item => {
        if (item.children && item.children.length > 0) {
            return (
                <TreeNode title={item.name}  key={item.menuId}>{renderTreeNode(item.children)}</TreeNode>
            )
        }
        //页面渲染
        if (item.pageItems && item.pageItems.length > 0) {
            return (<TreeNode title={item.name} key={item.menuId}>
                {item.pageItems.map(pageItem => {
                    //按钮渲染
                    if (pageItem.pageItemDTO && pageItem.pageItemDTO.length > 0) {
                        return <TreeNode title={renderButtonList(pageItem)} disableCheckbox></TreeNode>
                    }
                    return (<TreeNode title={pageItem.pageName} disableCheckbox/>
                    )
                })}
            </TreeNode>)


        }
        return <TreeNode title={item.name} key={item.menuId}/>
    })

}

//扁平化
const flattenArray=(arr)=>{
    let result = [];
    function flatten(items){
        items.forEach(item=>{
            if(Array.isArray(item)){
                flatten(item)
            }else if(item &&item.children && Array.isArray(item.children)){
                result.push({...item,children:undefined});
                flatten(item.children)
            }else{
                result.push(item);
            }
        })
    }
    flatten(arr)
    return result;
}
const checkMenu = (e)=>{
   state.menuList = removeSurround(removeLevelMore(flatToTree(flattenArray(state.menuList).map(item=>{
        if(e.includes(item.menuId)){
            return {...item,enabled:"Y"}
        }else{
            return {...item,enabled:''}
        }
    })).data))
}
const enableAllMenu = () => {
    Modal.confirm({
        title: "启用所有菜单",
        content: "你确定该用户所有菜单启用操作吗？",
        onOk: () => {
           
        },
        onCancel() {
            return;
        },
    });
}
const forbiddenAllMenu = () => {
    Modal.confirm({
        title: "该用户禁用所有菜单",
        content: "你确定该用户所有菜单禁用操作吗？",
        onOk: () => {
            onChangeAllData("N");
            const dataS1 = _this.voList.getData();
            _this.voList.deleteRows(dataS1);
        },
        onCancel() {
            return;
        },
    });
}
const save = () => {
    let data = flattenArray(state.menuList).map(item=>{
        return {...item,pageItems:JSON.stringify(item.pageItems)}
    })
    _this.$openLoading('保存中。。。')
    _this.$rest.post(`/dataform/save/list/system-MenuPermissionList`,data).then(res=>{
        _this.$Message.success('保存成功！')
        _this.$closeLoading()
        genData()
    }).catch(e=>{
        _this.$closeLoading()
        _this.$Message.error(e.message||'保存失败！')

    })
}
const search = (e) => {
    state.searchValue = e.target.value
    // if (e.target.value) {
    //     state.menuList = removeSurround(removeLevelMore(flatToTree(flattenArray(_this.menuList).filter(item => {
    //         return item.name.includes(e.target.value)

    //     })).data))
    // } else {
    //     state.menuList = _this.menuList;
    // }

}

const render = () => {

    return (
        <div>
            <div class={'ro-permission-save'}></div>
            <TopFixed
                button={
                    <>{props.readOnly?'':<Button onClick={save} style={{marginLeft:'10px'}}>保存</Button>}
                    </>}>
             
                    {state.menuList.length !== 0?
                <Tree
                    disabled={props.readOnly}
                    defaultExpandAll
                    selectable={false}
                    checkable={true}
                    checkedKeys={flattenArray(state.menuList).filter(item=>item.enabled==='Y').map(item=>item.menuId)}
                    onCheck={checkMenu}
                    height={750}>
                    {renderTreeNode(state.menuList)}</Tree>
                    :''}
            </TopFixed>
        </div>
    )
}
</script>
<style lang='less'>
.ro-permission-list {
    display: flex;
    background: #EBEBEB;
    align-items: center;
    .ro-permission-name {
        width: 350px;
    }
    
    .ro-permission-save {}

}
.ro-permission-search{
        input {
            height: 32px !important;
        }
    }
</style>
