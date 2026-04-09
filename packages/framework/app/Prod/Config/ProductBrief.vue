<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>

const _this = getCurrentInstance().proxy;
const props = defineProps({
  productId:{
    type:String
  },
  reading:Boolean
});

const state = reactive({
  richTextVal:'',
  defaultValue:'',
  productName:{},
  flag:false
});
onMounted(()=>{
  //console.log(props);
  _this.$rest.get(`/product/${props.productId}`,
    {
      dataSource: JSON.stringify(state.dataSource),
      columns: JSON.stringify(state.columns),
      modelId: state.modelId,
    }).then((data) => {
      //console.log(data.productName);
      //console.log(data.prodProfile);
      state.flag = true;
      state.productName = data.productName;
      state.richTextVal = data.prodProfile;
      state.defaultValue = data.prodProfile;
    }).catch((error) => {
        Message.error(error);
  });
})
const richChange = (e) => {
  state.richTextVal = e;
}
const save = (cb) => {
  //console.log(state.richTextVal,'__')
  _this.$rest.post('/product/profile/update',
    {
      //dataSource: JSON.stringify(state.dataSource),
      //columns: JSON.stringify(state.columns),
      //modelId: state.modelId,
      productId: props.productId,
      productProfile: state.richTextVal,
    }).then((data) => {
      cb && cb(false)
      _this.$Message.success("保存成功");
    }).catch((error) => {
      _this.$Message.error("保存失败");
      cb && cb(true)
  });
}
const render=()=>{
    return (<div>
        <div style={{
        padding:'0 10px',
        display:'flex',
        alignItems:'center'
      }}>
       <div style={{width:'100px'}}> 产品名称：</div><Text style={{width:'200px'}} readOnly value={state.productName}/>
      </div>
        {state.flag &&<div style={{marginTop:'10px'}} class={props.reading?'ro-readonly-richtext':''}> <RichText readOnly={props.reading} value={state.defaultValue} onChange={richChange} isModal={true}/></div>}
    </div>)
}
defineExpose({
  save
})
</script>
<style lang='less'>
.ro-readonly-richtext{
  .edui-notadd .edui-editor-toolbarbox{
  display: none;
}
.edui-editor-bottomContainer{
  display: none;
}
}

</style>
