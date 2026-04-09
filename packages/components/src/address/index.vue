<template>
  <component :is='render'></component>
</template>

<script setup lang='jsx'>
import { getDictTree } from '../../utils/base'
import {DownOutlined} from '@ant-design/icons-vue'
import { getValue,toJson,flatArray } from './tool';
import AddressModal from './AddressModalRec.vue';
import { onMounted, watch } from 'vue';
import { cache } from '@amix/tools';
import { Tooltip } from 'ant-design-vue';
import { AssistTooltip } from '..';
const { valueNullHolder, readingInfoUnderLine, _prefix } = inject('GLOBAL_CONFIG', {})

const _this = getCurrentInstance().proxy;
const props = defineProps({
  id: {
    type: String
  },
  //是否是只读文本
  reading: {
    type: Boolean
  },
  //是否只读
  readOnly: {
    type: Boolean
  },
  //组件的数据模板
  item: {
    type: Object
  },
  //如果值为true，表示该控件用在列表上
  isTable: {
    type: Boolean
  },
  //值为空时的占位符，在isTable为false有效
  valuenullholder: {
    type: String
  },
  //改变组件的值时触发事件
  onChange: {
    type: Function
  },
  joint: {
    type: Boolean,
    default: true
  },
  //是否可以搜索地址
  disableSearch: {
    type: Boolean,
    default: false
  },
  //使用字典项类型
  dictCode: {
    type: String,
    default: 'District'
  },
  //组件的值
  value: {
    type: [String, Object],
    default: ''
  },
  //字典项的请求
  dictItem: {
    type: String,
    default: '/dict/getDictTree'
  },
  //设置表单状态的函数（内部使用）
  setFormState: Function,
})
// console.log(props);
const state = reactive({
    value:toJson(props.value)||'',
    options:[]
});
onMounted(()=>{
  const District = _this.$cache.getCache('District')
  if(District){
    state.options = District
  }else{
    getDictTree(props.dictCode || 'District', props.dictItem).then((res) => {
      if(res.code==='00000000'){
        state.options = res.data
      }
    })
  }

})
watch(()=>props.value,(newValue,oldValue)=>{
  state.value = toJson(newValue)
})
onBeforeUnmount(() => {
  Object.keys(state).map(i=>{
    state[i] = null;
  })
})
const openAddressModal= () =>{
  console.log(props);

  
  let value ={}
  if(props.value){
    value = toJson(props.value)
  }
  _this.$openModal(<AddressModal options={state.options} code={value.code} detailAddress={value.detailAddress}/>,{
    title:"选择地址",
    defaultButton:true,
    onOk:(modal,component,btn)=>{
      let {code=[],detailAddress} = component.onSubmit()
      let flatOptions = flatArray(state.options)
      let name = code.map(i=>flatOptions.find(item=>item.code===i)['name'])
      let nameAddress = name.join(' ')
      state.value = {nameAddress,detailAddress}
      if(!code.length&&!name.length&&!nameAddress&&!detailAddress){
      props.onChange && props.onChange(null);
        
      }else{
      props.onChange && props.onChange(JSON.stringify({code, name,nameAddress,detailAddress}));
      }
      modal.close()
    }
  })
}
const render=()=>{
    const valueHolder = props.valuenullholder || valueNullHolder
  const styleObj =
    props.item && props.item.elementUIHint.htmlStyle && { ...JSON.parse(props.item.elementUIHint.htmlStyle) }
    if(props.isTable&&(props.readOnly||props.reading)){
      return <div><AssistTooltip title={(state.value?.nameAddress||'')+' '+(state.value?.detailAddress||'')}>
        {(state.value?.nameAddress||'')+' '+(state.value?.detailAddress||'')}</AssistTooltip></div>
    }
   if (props.readOnly) {
    return !props.isTable && !state.value
      ? (
        <div
          class={`${_prefix}-address ${_prefix}-address-disabled`}
          style={{ ...props.style, color: 'rgba(150,150,150,0.5)' }}
        >
          {valueHolder}
        </div >
      )
      : (
        <div class={`${_prefix}-address ${_prefix}-address-disabled`} style={{ ...props.style }}>

          <AssistTooltip title={(state.value?.nameAddress||'')+' '+(state.value?.detailAddress||'')}>
            {(state.value?.nameAddress||'')+' '+(state.value?.detailAddress||'')}
            </AssistTooltip>
        </div >

      )
  }
    return <div class={`${_prefix}-address`} onClick={openAddressModal}>
      <Tooltip title={(state.value?.nameAddress||'')+' '+(state.value?.detailAddress||'')}>
      <div class={`${_prefix}-address-content`} >{!state.value?.nameAddress&&!state.value?.detailAddress?<span style={{color:'rgba(0,0,0,0.25)'}}>请选择</span>:(state.value?.nameAddress||'')+' '+(state.value?.detailAddress||'')}</div></Tooltip>
            <DownOutlined class={`${_prefix}-address-select`}/>
    </div>
}
</script>
<style lang='less'>
.ro-address{
 background-color: #FFFFFF;
 display: flex;
 justify-content: space-between;
 align-items: center;
 height: 28px;    
 line-height: 28px;
 border: 1px solid #DCDCDC;
 border-radius: 3px;
 color:rgba(0, 0, 0, 0.88);
 white-space: nowrap;
 padding: 0px 7px;
 cursor: pointer;
 &-content{
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;

 }
 &-disabled{
  color:rgba(0, 0, 0, 0.9);
  background-color: #F7F8FA;
  overflow: hidden;
  display: block;
  text-overflow: ellipsis;
  cursor: unset;
  &:hover{
    border-color:#DCDCDC !important;
    cursor: unset;
  }
 }
 &-select{
  font-size: 12px;
  padding-right: 4px;
  color:rgba(0, 0, 0, 0.25);
 }
 &:hover{
  border-color: #347ae3;
 }
}
</style>
