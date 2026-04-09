<template>
    <SignerList :dataList="state.signerList" :signerAsDic="state.signerAsDic" v-if="state.hasInit"></SignerList>
</template>
<script setup>
  
  import { SignerList } from '@amix/components';
  
  let _this  = getCurrentInstance().proxy
  const props = defineProps(['objectId', 'objectType','dataSource'])
  
  const state = reactive({
    signerList:[],//签署方视角数据列表
    signerAsDic:[],//签署方字典
    hasInit:false
  })
  
  onMounted(() => {
  })
  
  //获取列表(不分页)
  const getSignerList = () => {
    let url=`/dataform/data/list/esign-ESignSignerList/objectId=${props.objectId};objectType=${props.objectType};dataSource=${props.dataSource};isPendingCancel=Y/1=1/0-0`
    _this.$rest.post(url,{},null,'mid')
        .then(res => {
          if (res) {
            state.signerList=res.body?.dataList;
            state.signerAsDic=res.dict?.SignerAs;
            state.hasInit=true;
            console.log('signerList:',state.signerList);
            console.log('signerAsDic:',state.signerAsDic);
          } 
        })
        .catch(error => {
          console.log('error',error);
            // 处理异常
        })
  }
  
  //页面挂载前，初始化数据源
  onBeforeMount(() => {
    getSignerList();
  })
  
  </script>
  
  <style lang="less">
  
  </style>
  