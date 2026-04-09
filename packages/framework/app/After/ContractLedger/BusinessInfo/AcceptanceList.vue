<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {Currency, Integer, NestedDataTable} from '@amix/components';
import ContractAcceptanceRecordList from './ContractAcceptanceRecordList';
import {objectFuncs} from '@amix/tools';
import { Modal} from 'ant-design-vue';
import { MinusSquareOutlined, PlusSquareOutlined } from '@ant-design/icons-vue';
 
const {filterProps} = objectFuncs;

const props = defineProps(['contractApplyId', 'contractStage','contractId']);

const _this  = getCurrentInstance().proxy;

const state = reactive({
  picIndex: -1,
  picList: [],
  currentPicInfo: null,
  visiable: false,
})

const nestRef = ref('');

const formReady = (voList) => {
  _this.voList = voList;
  _this.voList.addButton([
    {
      name: '一键下载',
      onClick: oneClickDownload,
    },
    {
      name: '查看历史意见',
      selectBind: true,
      onClick: oneClickHistory,
    },
  ]);
}

const dataReady = (volist) => {
  _this.volist = volist;
  let firstRow = _this.voList.getData()[0];

  if ((firstRow) && (firstRow.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(firstRow.bizType)){
    _this.volist.setColumnVisible("unitPrice", true);
    _this.volist.setColumnVisible("totalPrice", true);
    _this.volist.setColumnVisible("buyUnitPrice", false);
    _this.volist.setColumnVisible("buyTotalPrice", false);
  }else {
    _this.volist.setColumnVisible("unitPrice", false);
    _this.volist.setColumnVisible("totalPrice", false);
    _this.volist.setColumnVisible("buyUnitPrice", true);
    _this.volist.setColumnVisible("buyTotalPrice", true);
  }


  _this.volist.setTableFooter(bodyData => {

    const totalSummarizes = bodyData&& bodyData.totalSummarizes;

    return totalSummarizes ? <tfoot className="summary-footer-new">
    <tr>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header" style={{textAlign: 'center',}}>{"合计"}</td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header">
        <Integer value={totalSummarizes.quantity} reading/>
      </td>
      <td rowSpan={1} colSpan={1} className="header">
        {(firstRow) && (firstRow.bizType) && ['DIRECT_LEASE_MOV_DOM', 'DIRECT_LEASE_MOV_EXT', 'DIRECT_LEASE_IMMOV', 'FORMAL_BACK_LEASE_INVOICE', 'FORMAL_BACK_LEASE_NON_INVOICE'].includes(firstRow.bizType)?
            <Currency value={totalSummarizes.totalPrice} decimalDigits={2} reading/>
            :
            <Currency value={totalSummarizes.buyTotalPrice} decimalDigits={2} reading/>}
      </td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
      <td rowSpan={1} colSpan={1} className="header"></td>
    </tr>
    </tfoot> : null;
  });
}

// 一键下载
const oneClickDownload = () => {
  _this.$openLoading('下载中...')
  _this.$rest.download(`/follow/downloadImage/${props.contractId}/${props.contractApplyId}`, 'get',{},undefined, 'default','after').then(res=>{
    _this.$closeLoading()
  }).catch(e=>{
    _this.$Message.error('下载失败');

    _this.$closeLoading()
  })
}

// 查看历史意见
const oneClickHistory = () => {
  const childIds =[]
  _this.voList.getSonList().map(i=>i.exposed.getSelectedRows().map(i=>{
    childIds.push(i.equipId)
  }))
  if (childIds.length !== 1) {
    _this.$Message.error('请选择一条租赁物明细');
    return;
  }
  _this.$openModal(<ContractAcceptanceRecordList acceptEquipId={childIds[0]} contractId={props.contractId} contractStage={props.contractStage} />, {
    title: '查看历史意见',
    defaultButton: false
  });
}
// 获取图片网络路径
const getFileUrl = (fileId) => {
  const fileUrl= _this.$rest.getRequestURL(`/file/opr/showFile/${fileId}`,{},'config')
  return fileUrl;
}

// 预览照片
const handlePreview = (idx, list) => {
  state.picIndex = idx;
  state.picList = list;
  state.currentPicInfo = state.picList[idx];
  state.visiable = true;
}

const renderExpandIcon = ({expanded, onExpand, record}) => {
  const onClick = e => {
    e.stopPropagation();
    onExpand(record)
  }
 return expanded ? <MinusSquareOutlined class={'contractAccList-expandicon'} onClick={onClick}/> : <PlusSquareOutlined class={'contractAccList-expandicon'} onClick={onClick}/>
}

const handleCancel = () => {
  state.visiable = false;
}

const _render = () => {
  const footer = <>
  <Button disabled={state.picIndex==0} loading={false} 
      onClick={() => {   
        if(state.picIndex>0){
          state.picIndex-=1;       
          state.currentPicInfo=state.picList[state.picIndex];       
        }               
      }}>上一张
    </Button>
    <Button disabled={state.picIndex>=state.picList.length-1} loading={false} 
      onClick={() => {         
        if(state.picIndex<state.picList.length-1){
          state.picIndex+=1;    
          state.currentPicInfo=state.picList[state.picIndex];         
        }              
      }}>下一张
    </Button>
    <Button key="cancel" disabled={false} loading={false}
      onClick={() => {
        handleCancel();
      }}>关闭
    </Button></>
  return (
    <div class={'contractAccList'}>
      <NestedDataTable
        // className={'acceptanceListDt'}
        majorKey={'equipId'}
        selectionType={'multiple'}
        params={{ contractApplyId: props.contractApplyId, contractStage: props.contractStage }}
        expandIcon={renderExpandIcon}
        dataFormId={'contractledger-AcceptanceList'}
        disIndexColumn={true}
        formReady={formReady}
        dataReady={dataReady}
        ref={nestRef}
        defaultExpandAllRows={false}
        reading={props.readOnly}
        saveMessageEnable={false}
        sonDataForm={{
          majorKey: 'acceptEquipId',// 子表主键
          dataFormId: 'follow-AcceptanceSubList',
          selectionType: 'multiple',
          pagination: false,// 子列表显示分页控件
          pageSize: 50,// 默认展示50行数据
          getParamFunc: (parentRecord) => {
            return {
              equipId: parentRecord.equipId,
              equipmentName: parentRecord.equipmentName,
              contractApplyId: props.contractApplyId,
              contractStage: props.contractStage,
              contractId: props.contractId
            }
          },
          columnTemplate: {
            machineList: (row) => {
              if (row.text && row.text.length > 0) {
                const vnodeList = []
                row.text.forEach((pic, idx) => {
                  vnodeList.push(
                    <div>
                      <a onClick={() => { handlePreview(idx, row.text) }}>
                        {pic.fileName}
                      </a>
                    </div>
                  );
                })
                return vnodeList
              }
              return null;
            },
            nameplateList: (row) => {
              if (row.text && row.text.length > 0) {
                const vnodeList = []
                row.text.forEach((pic, idx)=>{
                  vnodeList.push(
                    <div key={'nl-'+pic.fileId}>
                      <a onClick={() => { handlePreview(idx, row.text) }}>{pic.fileName}</a>
                    </div>
                  );
                })
                return vnodeList                      
              }
              return '暂无文档';
            }
          }
        }}
      />
      <Modal
        title={`预览图片-${state.currentPicInfo ? state.currentPicInfo.fileName : ''}-(${state.picIndex + 1}/${state.picList.length})`}
        open={state.visiable}
        closable={true}
        width='900px'
        footer={footer}
        onCancel={handleCancel}
        height='840px'
        class='picBoxModal'>
        {state.currentPicInfo ? <img src={getFileUrl(state.currentPicInfo.fileId) || ''} style={{ maxWidth: '850px', height: 'auto', objecFit: 'cover' }} /> : ''}
      </Modal>
    </div>
  )
}
</script>
<style lang="less">
.contractAccList{
  position: relative;
  .ant-table-cell:has(.contractAccList-expandicon) {
    text-align: center;
  }
  &-icon{
    color:rgba(0,0,0,0.90);
    font-size:18px;
    position: absolute;
    top: 65px;
    left: 22px;
    cursor: pointer;
    z-index: 10;
  }
  &-expandicon {
    color:rgba(0,0,0,0.90);
    font-size:18px;
    vertical-align: middle;
  }
  .spnDelMachinePic{
    padding-left: 8px;
  }
  .picBoxModal{
    .ant-modal-content{
      height: 100%;    
    }
    .ant-modal-content .ant-modal-body {
      padding: 0 12px;
      height: calc(100% - 109px);
      justify-content: center;
      display: flex;
      align-items: center;
      overflow: scroll;
    }
    .ant-modal-footer {
      height: 40px !important;
    }
  }

  //控制子表自定义样式
  .ant-table-wrapper .ant-table.ant-table-small .ant-table-tbody .ant-table-wrapper:only-child .ant-table {

    .ant-table-thead{
      tr th{
        background:#D9EAFF !important;
        color: rgba(0,0,0,0.90) !important;
        line-height: 22px;
        font-weight: 400 !important;
      }
    }

    //控制子表单元格中的input框的长度
    td.ant-table-cell{
      input[type='text']{
        min-width: 150px;
      }
    }
   
  }
  .ant-table-expand-icon-col{
      min-width: 48px;
    }
}
</style>
