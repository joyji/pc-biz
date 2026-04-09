<template>
    <component :is="render"></component>
</template>
<script lang="jsx" setup>
import { Icon } from "@amix/components"
import { Col, Row, Table,Spin } from 'ant-design-vue';
import Tree from './Tree.vue';
import { cache } from '@amix/tools';
import { nextTick, onMounted, reactive } from 'vue';
 
let _this  = getCurrentInstance().proxy
const menu = JSON.parse(cache.getItem('menu'))

const state = reactive({
    hasInit:false,
    columns: [],
    data: [],
    selectedRecord:null,
    selectedMenuKeys:[],
    treeMenu:[]
})

onBeforeMount(() => {
    state.treeMenu=menu.map(it=>{
        if(it.id=='Home'){
            return {...it,disabled:true}
        }return it;
    })
    getMenus();
})

onMounted(() => {
    state.columns = [
        {
            dataIndex: 'index',
            title: '序号',
            key: 'index',
            width: 80,
            align: 'center',
        }, {
            dataIndex: 'name',
            title: '菜单名称',
            key: 'name',
        }, 
        {
            dataIndex: 'menuPath',
            title: '菜单路径',
            key: 'menuPath',
        }
    ]
})

const onCheck = (a, checkedKeys, selectedValues,node) => {
    console.log(checkedKeys, selectedValues);
    state.data = selectedValues.map((item, index) => {
        return {
            ...item,
            key: item.id,
            index: index + 1,
            // menuName: item.name,
            menuPath:item.menuPath || item.name
        }
    })
    const matchedMenus = findMenuByIds(menu,state.data.map(it=>it.id));
    state.data=matchedMenus;
}

// 递归函数，遍历菜单并根据 ID 匹配（确保顺序正确）
const findMenuByIds=(menuData,ids,currentPath='')=>{
    // 结果数组
    const result = [];

    //保存菜单信息、菜单顺序、路径
    const menuIndex={};

    function collectMenuIndex(menuData,currentPath){
        // 遍历菜单数据
        menuData.forEach((item, index) => {
            const fullPath=currentPath ? `${currentPath}/${item.name}`:item.name;
            menuIndex[item.id]={...item,key: item.id,menuPath:fullPath};

            // 如果有子菜单，递归查找子菜单
            if (item.children) {
                collectMenuIndex(item.children,fullPath)
            }
        });
    }

    collectMenuIndex(menuData,currentPath);

    ids.forEach((id,idx)=>{
        if(menuIndex[id]){
            result.push({...menuIndex[id],index:idx+1});
        }
    })

  return result;
}

const getMenus=()=>{
   _this.$rest.get('/navigation/getUserNavigation/false', {})
    .then(res => {
        if (res) {
        state.selectedMenuKeys=res.data || [];
        // 调用函数并传入菜单数据和 ID 数组
        if(state.selectedMenuKeys.length>0){
            const matchedMenus = findMenuByIds(menu,state.selectedMenuKeys);
            state.data=matchedMenus;
        }
        state.hasInit=true;
        } else {
            _this.$Message.error(langData.base.appframe.common.saveFailed)
        }
    })
    .catch(error => {
        // 处理异常
    }) 
}

const saveMenus = () => {
    let navigation=state.data.map(it=>it.key);
    _this.$rest.post(`/navigation/saveUserNavigation/${navigation}`, {})
        .then(res => {
          if (res) {
              _this.$Message.success(langData.base.appframe.common.saveSuccess)
          } else {
              _this.$Message.error(langData.base.appframe.common.saveFailed)
          }
        })
        .catch(error => {
            // 处理异常
        })
}

const onSelectRow = (record,selected,selectedRows,nativeEvent) => {
    state.selectedRecord=record;
}


// 判断是否是第一个元素
const isFirst = () =>{
    return state.data.filter(it=>it.id==state.selectedRecord.id)[0].index-1 === 0;
}
// 判断是否是最后一个元素
const isLast = (record) => {
    return state.data.filter(it=>it.id==state.selectedRecord.id)[0].index-1=== state.data.length - 1;
}
// 上移
const moveUp = (a,setArg,c) =>{     
    if(!state.selectedRecord){
        _this.$Message.warn('请选择一行');
        return;
    }
    if(isFirst()){
        return;
    }
    _this.$openLoading()
    //按钮有800毫米的防抖，因此增加loading遮罩
    setTimeout(() => {
        const index = state.data.filter(it=>it.id==state.selectedRecord.id)[0].index-1
        if (index > 0) {
            // 交换当前项和上一项
            const temp = state.data[index - 1];
            state.data[index - 1]= state.selectedRecord;
            state.data[index ]=temp; 
            nextTick(()=>{ 
                state.data = state.data.map((it,idx)=>{return {...it,index:idx+1}})            
            })
        }
        _this.$closeLoading()
    }, 500);
}
// 下移
const moveDown = () => {
    if(!state.selectedRecord){
        _this.$Message.warn('请选择一行');
        return;
    }
    if(isLast()){
        return;
    }
    _this.$openLoading()
        //按钮有800毫米的防抖，因此增加loading遮罩
        setTimeout(() => {
        const index =state.data.filter(it=>it.id==state.selectedRecord.id)[0].index-1;
        if (index < state.data.length - 1) {
            // 交换当前项和下一项
            const temp = state.data[index + 1];//下一项
            state.data[index + 1]= state.selectedRecord;
            state.data[index]=temp;

            nextTick(()=>{
                state.data = state.data.map((it,idx)=>{return {...it,index:idx+1}})
            })
        }
        _this.$closeLoading()
    }, 500);
}

const remove = () => {
    if(!state.selectedRecord){
        _this.$Message.warn('请选择一行');
        return;
    }
    state.data=state.data.filter(it=>it.id!=state.selectedRecord.id);
    state.selectedRecord=null;
    state.selectedMenuKeys=state.data.map(it=>it.id);
    state.hasInit=false;
    nextTick(()=>{
        state.data = state.data.map((it,idx)=>{return {...it,index:idx+1}})
        state.hasInit=true;
    })
}



const render = () => {
    return (
    <div class="pnlPersonalManager">
        <div class='pnlPersonalManager-header'></div>
        <Row>
            <div class='pnlPersonalManager-left'>
                {state.hasInit && <Tree onCheck={onCheck} treeData={state.treeMenu} nodeKey="id" nodeTitle="name" selectedValues={state.selectedMenuKeys}/>}
            </div>
            <div class='pnlPersonalManager-split'>
            <div style={{width: '16px', backgroundColor: '#F2F3F5', height: 'calc(100vh - 106px)'}}></div></div>
            <div style={{padding:'0 20px', width: 'calc(100vw - 376px)'}}>
                <div style={{ marginTop: '14px' }}>         
                    <span class='infoMsg'> 
                        <Icon type='Icon-Message-Info-2-Medium2' style={{ fontSize: "16px", color: '#0F56D5' }}></Icon>
                        <span class='desc'>我的导航默认按照菜单使用频率从高到低排序，您也可以选择菜单来实现自定义导航。自定义菜单不满8项将以使用频率高的菜单补足。</span> 
                    </span>
                </div>
                <div>
                    <div style={{paddingBottom:'16px'}}>
                        <Button onClick={saveMenus} type="primary" style={{ marginRight: '6px' }}>保存</Button>
                        <Button onClick={remove} style={{ marginRight: '6px' }}>删除</Button>
                        <Button onClick={moveUp} style={{ marginRight: '6px' }} >上移</Button>
                        <Button onClick={moveDown}  style={{ marginRight: '6px' }}>下移</Button>
                    </div>
                        <Table columns={state.columns} dataSource={state.data} pagination={false} rowSelection={{selections:true,type:'radio', onSelect:onSelectRow }}/>
                </div>
            </div>
        </Row>
    </div>
    )
}
</script>

<style lang='less'>
.pnlPersonalManager {
   .ant-row {
    flex-wrap: nowrap;
   }
   &-header{
    background-color: #F2F3F5;
    height: 8px;
   }
  .infoMsg {
   margin-bottom: 16px;

    background: #BAE0FF;
    padding: 9px 12px;
    color: rgba(0, 0, 0, 0.88);
    font-size: 13px;
    display: flex;
    border-radius: 8px;
    align-items: center;

    .desc {
      padding-left: 8px;
    }
  }
  .ant-tree-list {
    margin-top: 10px;
  }
  .pnlPersonalManager-split {
    position: relative;
  }
  .pnlPersonalManager-left {
    width: 360px;
  }
}
</style>