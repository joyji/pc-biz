<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
//电签-+ 组件

import { ContractPartyDetail } from '@amix/components'//新增签约主体组件
const COMPONENT_NAME = 'RoContractPartyList'

defineOptions({
  name: COMPONENT_NAME
})

const  _this  = getCurrentInstance().proxy;
const attrs = useAttrs()

const props = defineProps({
  dataFormId: {
    type: String,
  },
  contractDocumentId: {
    type: String,
    require: true
  },
  baseFileId: {
    type: String,
    require: true
  },
  closeCallBack: {
    type: Function
  },
  detailInfo: {
    type: Object
  },
  contractId: {
    type: String
  },
  objectId: {
    type: String
  },
  objectType: {
    type: String
  },
  changeContent: {
    type: String
  },
  documentType: {
    type: String
  },
  pdfUrl:{
    type:String
  },
  custUpload:{
    type:String
  },
  //指定签章回写方式
  reWriteMode:{
    type:Number    
  }

})
const state = reactive({ ...props })

onMounted(() => {
})

const formReady = async (voList) => {
  _this.voList = voList;
  voList.addButton([{
    name: '新增签约主体',
    onClick: addContractParty
  },
  {
    name: '配置签章',
    onClick: setEsignPosition
  },
  {
    name: '预览签章',
    onClick: previewEsignPosition
  },
  {
    name: '删除',
    onClick: deleteContractParty,
    selectBind: true,
  },])
};

const dataReady = (voList) => {
  _this.voList = voList;

  // 操作类型
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return <div>
      <a onClick={() => editContractParty(record)}>修改</a>
    </div>;
  });
};

//新增签约主体
const addContractParty = () => {
  _this.$openModal(<ContractPartyDetail contextPath={'mid'}
    param={{
      objectId: props.objectId,
      objectType: props.objectType,
      contractDocSignatoryId: props.contractDocumentId,
      contractDocumentId: props.contractDocumentId,
      documentType: props.documentType,
    }}
    contractId={props.contractId}
    changeContent={props.changeContent}
  />, {
    contractDocSignatoryId: '',
    title: '新增签约方',
    width: '88%',
    contractDocumentId: props.contractDocumentId,
    defaultButton: true,
    onOk(modal, component, button) {
      // component为弹窗内的组件实例
      // 处理确定按钮的点击事件
      component.saveSignatoryConfig((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh();
        } else {
          btn.setLoading(false); // 取消按钮加载状态
        }
      });
    },
    onCancel(a, b) {
      // 处理取消按钮的点击事件
    }
  })
}

//修改签约方 
const editContractParty = (record) => {
  _this.$openModal(<ContractPartyDetail contextPath={'mid'} param={{
    contractDocSignatoryId: record.contractDocSignatoryId,
    contractDocumentId: props.contractDocumentId
  }} data={record}
    operation={'edit'}
    changeContent={props.changeContent}
    contractId={props.contractId} />, {
    contractDocSignatoryId: record.contractDocSignatoryId,
    contractDocumentId: props.contractDocumentId,
    title: '修改签约方',
    width: '88%',
    defaultButton: true,
    onOk(modal, component, button) {
      // component为弹窗内的组件实例
      // 处理确定按钮的点击事件
      // 处理确定按钮的点击事件
      component.saveSignatoryConfig((err, value) => {
        if (!err) {
          modal.close();
          tableRefresh();
        } else {
          btn.setLoading(false); // 取消按钮加载状态
        }
      });
    },
    onCancel(a, b) {
      // 处理取消按钮的点击事件
    }
  })
}
//预览签章
const previewEsignPosition = () => {
  const info= {
    contractDocumentId: state.contractDocumentId,//合同ID
    baseFileId: state.baseFileId,//文件baseFileID
    context: 'mid',
    isView: true,
    pdfUrl:props.pdfUrl||'',
    custUpload:  props.custUpload||'Y',//自定义上传文件
    noMenu:true,
    reWriteMode:props.reWriteMode||0
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}

//配置签章
const setEsignPosition = () => {
  const info= {
      contractDocumentId: state.contractDocumentId,
      baseFileId: state.baseFileId,
      context: 'mid',
      isView: false,
      custUpload: props.custUpload||'Y',//自定义上传文件
      pdfUrl:props.pdfUrl||'',
      noMenu:true,
      reWriteMode:props.reWriteMode||0
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}


//删除签约主体
const deleteContractParty = () => {
  const selectedRow = _this.voList.getSelectedRow();
  _this.$Modal.confirm({
    title: '删除确认',
    content: '您确定删除吗？删除后数据不可恢复！',
    onOk: () => {
      _this.voList.deleteRow(selectedRow).then(() => {
        _this.voList.refresh();
      }).catch(error => {
        _this.$Message.error(error.message || '删除失败');
      })
    }
  });
}

const tableRefresh = () => {
  _this.voList.refresh();
};

const render = () => {
  return (<DataTable
    dataFormId={state.dataFormId}
    formReady={formReady}
    contextPath={'mid'}
    dataReady={dataReady}
    pageSize={0}
    params={{ contractDocumentId: state.contractDocumentId }}
  />)
}

</script>

<style lang="less"></style>