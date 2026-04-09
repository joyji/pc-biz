<template>
    <div class="ro-takeadvice-modal">
        <div class="ro-takeadvice-unselect">
            <div class="ro-takeadvice-header">待选择人员</div>
            <a-input v-model:value="state.searchValue" class="ro-takeadvice-search" placeholder="请输入">
                <template #suffix>
                    <search-outlined/>
                </template>
                
                </a-input>
            <div class="ro-takeadvice-unselect-content" ref="wrapperRef">
                <a-spin :spinning="state.loading" tip="加载中">
                    <a-tree
                    checkable
                    :expanded-keys="state.expandedKeys" 
                    :auto-expand-parent="true"
                    :tree-data="state.dataSource"
                    v-model:checkedKeys="state.checkedKeys"
                    :field-names="{children:'children',title:'name',key:'code'}" 
                    @expand="onExpand"
                    >
                    <template #title="{name, id}">
                        <span v-if="state.searchValue&&name.includes(state.searchValue)" :id=id>
                            <span>{{ name.substring(0,name.indexOf(state.searchValue)) }}</span>
                            <span  style="color:#F53F3F">{{ state.searchValue }}</span>
                            <span>{{ name.substring(name.indexOf(state.searchValue)+state.searchValue.length) }}</span>
                        </span>
                        <span v-else :id=id>{{ name }}</span>
                </template>
                </a-tree>
            </a-spin>
                </div>
        </div>
        <div class="ro-takeadvice-select">
            <div class="ro-takeadvice-header">已选择人员</div>
            <div class="ro-takeadvice-select-content">
               <div v-for="(item,index) in state.checkedNodes" :key="item.code">
                <div :class="['ro-takeadvice-select-item',index%2===0?'ro-takeadvice-select-item-double':'ro-takeadvice-select-item-single']">
                    <div class="ro-takeadvice-select-item-name">{{ item.name }}</div>
                    <close-outlined class="ro-takeadvice-select-item-close" @click="()=>cancelSelect(item.code)"/>
                </div>
            </div>
            </div>
        </div>
    </div>
</template>
<script setup>
import { nextTick, onBeforeMount,onMounted, watch } from 'vue';

import { SearchOutlined ,CloseOutlined} from '@ant-design/icons-vue';

const COMPONENT_NAME = 'RoSelectModal'
defineOptions({
  name: COMPONENT_NAME
})

const props = defineProps({
 params:Object,
 defaultSelectedRows:Array
})

const wrapperRef = ref(null)
const serachKey = ref(null)

console.log(props)
const  _this  = getCurrentInstance().proxy;

const state = reactive({
 dataSource:[],
 loading:true,
 searchValue:'',
 checkedKeys:[],
 checkedNodes:[],
 expandedKeys:[],
 searchIds: [],
 autoExpandParent:true
});

const onExpand = (keys) => {
    state.expandedKeys = keys;
    state.autoExpandParent = false;
};

//把接口数据格式化
const fmtTreeData = (dataSource) => {
    return dataSource.map(item => {
        return transformItem(item)    
    }); 
}

const transformItem=(item) => {
    const { children, value } = item;
    let userList = value?.userList || [];
    
     // 计算当前节点是否可选(children为空 ，并且userList为空,设置为禁用)     
    let disabled=false;
    if((!children || children.length==0) && (userList.length==0) ){
        disabled=true;
    }
    //当前节点既有children,也有userList，把userList里面所有人的type设置为person，支持选中（处理个人节点 与 部门节点平级的情况）
    if(children && children.length>0 && userList.length>0){
        userList= userList.map(item=>{
            return {...item,type:'person'}
        }) 
	};  
	return {
		...item.value,        
		children: (children && children.length>0) ? item.children.map(child => transformItem(child)).concat(userList) : userList.map(item=>{
            return {...item,type:'person'}
        }),// 递归处理子节点
        disabled: disabled,
	};
} 

const loadTree = () => {  
  _this.$rest.get('/org/full-org-and-user-tree',undefined,undefined,'config')
    .then((res) => {
      if(res.code==='00000000'){
        state.dataSource = fmtTreeData(res.data);
      }
      state.loading = false;
    }).catch(e=>{
      state.loading = false;
    })
}

onBeforeMount(() => {
    loadTree();
})

//根据选中的keys，递归出名字和key
const findTitlesByKeys = (data, keys) => {
  const results = [];

  function recurse(nodes) {
    for (const node of nodes) {
      if (keys.includes(node.code) && node.type==='person') {//node.workNo 非空，表示只选人员
        results.push(node);
      }
      if (node.children) {
        recurse(node.children);
      }
    }
  }
  recurse(data);
  return results;
}

//根据搜索条件，递归出key
const findTitlesByValue = (data, value) => {
  const results = [];

  function recurse(nodes) {
    for (const node of nodes) {
        if(node.name.indexOf(value.trim())>-1){//node.workNo 非空，表示只选人员 
            results.push(node.code);
        }
        if (node.children) {
            recurse(node.children);
        }
    }
  }
  recurse(data);
  return results;
}

const findTitlesById = (data, value) => {
  const results = [];

  function recurse(nodes) {
    for (const node of nodes) {
        if(node.name.indexOf(value.trim())>-1){//node.workNo 非空，表示只选人员 
            results.push(node.id);
        }
        if (node.children) {
            recurse(node.children);
        }
    }
  }
  recurse(data);
  return results;
}

const getDistance = (element) => {
  const { top } = element.getBoundingClientRect();
  const { top : wrapperTop } = wrapperRef.value.getBoundingClientRect();
  return Math.floor(top - wrapperTop)
}

//监听搜索
watch(()=>state.searchValue,(value)=>{
    state.expandedKeys = findTitlesByValue(state.dataSource,value)
    state.searchIds = findTitlesById(state.dataSource, value)
    state.autoExpandParent = true;
    if (wrapperRef.value && state.searchIds.length) {
        nextTick(() => {
            const firstKey = state.searchIds[0];
            if (serachKey.value === firstKey && wrapperRef.value.scrollTop) return; 
            serachKey.value = firstKey;
            const firstChild = document.getElementById(firstKey);
            const top = firstChild && getDistance(firstChild) || 0;
            wrapperRef.value.scrollTo({
                top: top,
                behavior: 'smooth'
            })
        }) 
    }
    if (!state.searchValue) {
        wrapperRef.value.scrollTo({
            top: 0,
            behavior: 'smooth'
        })
    }
},{
    deep:true
})

//监听树选中项，勾选树的时候，更新右侧数据
watch(()=>state.checkedKeys,(checkedKeys)=>{
    state.checkedNodes=findTitlesByKeys(state.dataSource,checkedKeys).reduce((arr,cur)=>{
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
    .ro-takeadvice-unselect ::-webkit-scrollbar-thumb {
       height: 60px !important;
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