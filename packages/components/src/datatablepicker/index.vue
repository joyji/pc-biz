<template>
  <component :is="_renderDataTablePicker"/>
</template>
<script setup lang="jsx">
import {DataTable, Icon, Modal,Button} from '../index'
import {objectFuncs} from "@amix/tools"
import {getComponentLangData} from '../../utils/lang';

const COMPONENT_NAME = 'RoDataTablePicker'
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
  formReady:{
    type:Function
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
    default:true
  },
  selectedRowKeys:{
    type:Array 
  },
  majorKey:{
    type:String
  },
  selections:{
    type:Boolean
  }, 
  clear:{
    type:Function
  },
  //展示的字段
  majorText:{
    type:String
  },
  //是否展示清空按钮
  showClearBtn:{
    type:Boolean
  },
  //是否隐藏高级搜索
  hideAdBtn:{
    type:Boolean
  },
  openAdSearch:{
    type:Boolean,
  },
  hiddenTooltipColumns:{
    type:Array
  },
  autoClose:{
    type:Boolean,
    default:true
  },
  //自定义挂载的tab页面，不传入的时候，默认挂在当前dom上
  activeTabId:{
    type:String
  },
})

const state = reactive({
  visible: false,
  selectedRows: [],
  showClearBtn:props.showClearBtn
})

const {proxy} = getCurrentInstance();
const _this = proxy;
const datatablePickerThis = {}
const getParams = () => {
  if (typeof props.params === 'function') {
    return props.params();
  }
  return props.params;
};
const showModal = () => {
  if ((!props.iconClick) || (props.iconClick && props.iconClick())) {
    state.visible = true;
  }
};
const close = () =>{
  state.visible = false;
}
const handleOk = (e) => {
  if( state.selectedRows.length==0){
    _this.$Message.error('请选中一条数据!');
    return 
  }else{
    if(props.autoClose){
      state.visible = false;
    }
    const allData = datatablePickerThis.dataList?.getAllSelectedRows() || [];
    if (props.selectionType !== 'multiple') {
      props.onOk && props.onOk(e, state.selectedRows[0],()=>state.visible=false);
    } else {
      props.onOk && props.onOk(e, allData,()=>state.visible=false);
    }
  }
  
};
const handleCancel = (e) => {
  state.visible = false;
  const allData = datatablePickerThis.dataList?.getAllSelectedRows() || [];
  if (props.selectionType !== 'multiple') {
    props.onCancel && props.onCancel(e, state.selectedRows[0]);
  } else {
    props.onCancel && props.onCancel(e, allData);
  }
};

const rowOnDoubleClick = (e, record) => {
  state.visible = false;
  props.rowOnDoubleClick && props.rowOnDoubleClick(e, record);
};
const dataTableOnSelectRow = (keys, rows) => {
  state.selectedRows = rows;
  props.onSelectRow && props.onSelectRow(keys, rows);

};
const dataReady = (dataList) => {
  datatablePickerThis.dataList = dataList;
  props.dataReady && props.dataReady(dataList);
};
//清空选中项
const clearSelectedRows = () => {
  debugger
  state.selectedRows=[];
  props.clear && props.clear();
}

const renderChildContext = () => {
  if (!props.dataFormId) {
    Modal.error({
      title: getComponentLangData().error,
      content: getComponentLangData().pleaseConfirmTheIncomingTemplateParameters,
    });
    return <div/>;
  }  
  return (
    <div style={{maxHeight:'calc(100vh - 150px)',overflow: 'auto'}}>
      <DataTable
          {...filterProps(props, ['title', 'okText', 'cancelText', 'visible', 'onOk', 'onCancel',
            'width', 'reading', 'onSelectRow','showClearBtn'])}
          dataReady={dataReady}
          isModal={true}
          autoScroll={true}
          params={getParams()}
          onSelectRow={dataTableOnSelectRow}
          rowOnDoubleClick={rowOnDoubleClick}
      />
    </div>
  );
};
 

const _renderDataTablePicker = () => {
  return (
      <>
        <span class='addonIcon'>
          <Icon
              type="Icon-Form-SelectPopup-Nomal"
              onClick={showModal}
              style={{height: 20, lineHeight: '23px', ...props.style, cursor: 'pointer'}}
          />
      </span>
        {
          props.showClearBtn?
          <Button class="btnTableClear" type={''}style={{height: 20, lineHeight: '23px', ...props.btnStyle, cursor: 'pointer',marginLeft:'12px',
                height: '100%',border:'none', borderTop:'none',borderBottom:'none',borderRight:'none',background: 'none'}} size={'small'}
                onClick={clearSelectedRows}>清空</Button>   
          :''       
        }        
        <Modal
            title={props.title || getComponentLangData().dialogueCheckbox}
            okText={props.okText || getComponentLangData().confirmInter}
            cancelText={props.cancelText || getComponentLangData().cancel}
            open={state.visible}
            onOk={handleOk}
            onCancel={handleCancel}
            width='61.8%'
            getContainer={() =>props.activeTabId ? document.getElementById(props.activeTabId) : document.body}
        >
          {state.visible ? renderChildContext() : null}
        </Modal>       
      </>
  );
}

</script>
<style lang="less">
.btnTableClear{
  position: relative;
  span{
    padding-left: 10px;
  }
}
.btnTableClear:before{
  position: absolute;
  content: '';
  width: 1px;
  height: 27px;
  background: #d9d9d9;
  left: 0;
}
 
</style>
