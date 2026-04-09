<template>
    <component :is="renderComponent" />
</template>
<script setup lang="jsx">
 
import { DataTablePicker,Text, Icon } from '..';
import {objectFuncs} from "@amix/tools"
import {Popover} from 'ant-design-vue';
const _this = getCurrentInstance().proxy


const COMPONENT_NAME = 'RoMultiTablePicker'
defineOptions({
  name: COMPONENT_NAME,
})

/* eslint-disable */
const {filterProps} = objectFuncs

const props = defineProps({
  //请求可选项数据所必需的参数
  params: {
    type: [Object, Function]
  },
  //后置icon图标的样式
  style: {
    type: Object
  },
  //弹出框标题
  title: {
    type: String
  },
  //确认按钮文字描述
  okText: {
    type: String
  },
  //取消按钮文字描述
  cancelText: {
    type: String
  },
  //选择数据时方式,多选为multiple
  selectionType: {
    type: String
  },
  //dataFormId
  dataFormId: {
    type: String
  },
  //后置图标是否能够点击
  iconClick: {
    type: Function
  },
  //弹出框取消按钮
  onCancel: {
    type: Function
  },
  //弹出框确定按钮
  onOk: {
    type: Function
  },
  //行双击时的回调
  rowOnDoubleClick: {
    type: Function
  },
  //数据选中时的回调
  onSelectRow: {
    type: Function
  },
  //DataTable实例，有数据
  dataReady: {
    type: Function
  },
  contextPath:{
    type:String
  },
  //以下属性在做多选的时候需要
  //是否支持跨页选择
  btnStyle:{
    type: Object
  },
  crossPageSelect:{
    type:Boolean,
    default:false
  },
  selectedRowKeys:{
    type:Array 
  },
  majorKey:{
    type:String,
  },
  selections:{
    type:Boolean
  }, 
  //清空
  onClear:{
    type:Function
  },
  //是否展示清空按钮
  showClearBtn:{
    type:Boolean
  },
  //展示的字段
  majorText:{
    type:String
  },
  defaultSelectedRows:{
    type:Array
  },
  readOnly:{
    type:Boolean
  },
  openAdSearch:{
    type:Boolean
  }
})

const state = reactive({
  tempSelectedRows:[],//临时存储
  tempSelectedRowKeys:[],//临时存储
  selectedRowKeys:[],
  loading: false,
  selectedRows:[], 
  defaultSelectedRows:[],
  showPopover:false, 
});

//行选中
const onSelectRowEvent = (selectedkeys,selectedRows) => {

    const rowIds=state.tempSelectedRows.map(it=>it[props.majorKey]);
    selectedRows.forEach(selItem=>{
        if(!rowIds.includes( selItem[props.majorKey])){
            state.tempSelectedRows.push(selItem);
            state.tempSelectedRowKeys.push(selItem[props.majorKey]);
        }
    })

    props.onSelectRow && props.onSelectRow(state.tempSelectedRowKeys, state.tempSelectedRows);     
}

//清空
const onClear = () => {
    state.selectedRowKeys=[];
    state.selectedRows=[];      
    props.onClear && props.onClear();
}

//单个移除
const removeItem = (rows,majorKey) => {
    if(rows!='-1'){//内部操作,不需要重新设置选中行;
      setSelectedRows(rows);
    }
    state.selectedRows=state.selectedRows.filter(it=>it[props.majorKey]!=majorKey);
    state.selectedRowKeys=state.selectedRowKeys.filter(it=>it!=majorKey);
}

onBeforeMount(() => {  
  if(props.defaultSelectedRows && props.defaultSelectedRows.length>0){
    state.selectedRows=[...props.defaultSelectedRows];
  }
})

const handleVisibleChange = (visible) => {  
  state.showPopover=visible;
}

const setSelectedRows = (selectedRows) => {
  state.selectedRows=selectedRows;
}


const renderComponent = () => {

  const itemCss={display: 'inline-flex',alignItems: 'center',background: '#ddd',borderRadius: '2px',padding:'4px 8px',margin: '0 8px 8px'};
  const defaultContent= _this.$slots.result?_this.$slots.result(): <div class='pickerResultDefault'>  
      {
        state.selectedRows && state.selectedRows.length>0?
          state.selectedRows.map((it)=>
              <div class="seletedItem" style={itemCss}>
                <span class="txt">{it[props.majorText]}</span>
                {props.readOnly?'':<Icon onClick={()=>removeItem('-1',it[props.majorKey])} type='Icon-Btn-Delete3' style={{color:'red',fontSize:'22px'}}></Icon>}
                </div>
          )
        :'未选择数据'
      }
      </div>;
  return <Popover overlayClassName='pickerPopover' onOpenChange={handleVisibleChange} open={state.showPopover} content={defaultContent} placement={'bottom'} trigger={'hover'} style={{maxWidth:'500px'}}>

  <div class='pickerContainer'>        
   <Text id='txtChoose'       
        style={{cursor:'pointer'}}
        readOnly={true}
        value={state.selectedRows.map(i=>i[props.majorText]).join(',')}  
        suffix={<DataTablePicker
        {...filterProps(props, [ 'okText', 'cancelText', 'visible', 'onOk','onCancel',
            'width', 'reading', 'onSelectRow'])}      
        selectionType ={'multiple'}         
        crossPageSelect={true}
        majorKey={props.majorKey}
        majorText={props.majorText}
        onSelectRow={onSelectRowEvent}
        defaultSelectedRows={state.defaultSelectedRows}
        selections={props.selections}
        showClearBtn={props.showClearBtn}
        clear={onClear}
        // iconClick={!props.readOnly}
        onOk={(e, rows) => {                     
            props.onOk && props.onOk(rows);
        }}/>}
    />       
  </div>
</Popover>
}

defineExpose({
  removeItem,
  setSelectedRows
})

</script>

<style lang="less">

.billModal{ 
    .ant-modal-content .ant-modal-footer{
        justify-content: center !important;
    }
}
 .pickerPopover{ 
  
  .ant-popover-inner-content{
    padding: 0px !important;
    max-width: 800px;
  }
}
</style>