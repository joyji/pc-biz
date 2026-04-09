<template>
  <component :is="_renderTrainManager" />
</template>

<script lang="jsx" setup>

import ContractConfig from './ContractConfig.vue';
import ContractDocumentSign from './document/ContractDocumentSign.vue';
import SignerInfo from './ContractSignInfo.vue';
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
const props = defineProps({
  contractDocumentId: String,
  contractApplyId: String,
  type: {
    type: String,   // 数据类型
    default: 'normal', // 默认值
  },
  fileId:String,
  fileName:String,
  baseFileId:String,
  isManualUpload:String,
  contextPath: {
    type: String,
    default: 'mid',
  },
  tableRefresh:Function,
  dataType: String,
  //联动刷新相同签约人提示
  flushSameSignerInfo: {
    type: Boolean,
    default: false,
  }
})
const state = reactive({
  extParams: {
    contractDocumentId: props.contractDocumentId
  }
})

onUnmounted(() =>{
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  insThis = null
  Object.keys(state).map(key => {
    state[key] = null
  })
})

const formReady = (voList) => {
  insThis.voList = voList
  if (props.type === 'normal') {
    insThis.voList.addButton([{
      name: '新增签约主体',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      onClick: () => addMainSignInfo()
    },  {
      name: '配置签章',
      type: 'primary',
      onClick: () => setEsignPosition()
    },  {
      name: '修改',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      selectBind: true,
      onClick: () => editMainSignInfo()
    },{
      selectBind: true,
      name: '删除',
      type: 'danger',
      onClick: () => deleteMainSignInfo()
    },{
      name: '预览签章',
      onClick: () => previewEsignPosition()
    }])
  } else {
    insThis.voList.addButton([{
      name: '修改',
      type: 'primary',
      onClick: () => openEditTab()
    }])
  }
}

const openEditTab = () => {
  const selectedRows=insThis.voList.getSelectedRows()
  if(selectedRows.length!=1){
    _this.$Message.error('需要选择一条数据')
    return
  }
  _this.$openModal(<SignerInfo/>, {
    contractDocSignatoryId: selectedRows[0].contractDocSignatoryId,
    signStatus: selectedRows[0].signStatus,
    contextPath: 'mid',
    dataType: props.dataType,
    title: '修改签约人',
    width: '50%',
    defaultButton: true,
    onOk: (modal, compnent, btn) => {
      if (props.dataType && props.dataType === 'DIY') {
        if (compnent.getMobilePhone() === selectedRows[0].receiverContact) {
          _this.$Message.error("修改前手机号与修改后手机号一致，不允许修改");
          return;
        }
      }
      const cb=(refreshAll)=>{
        compnent.save((err, value) => {
          if (!err) {
            modal.close();
            tableRefresh()
          } else {
            btn.setLoading(false); // 取消按钮加载状态
          }
        },{refreshAll});
      }
      if(props.flushSameSignerInfo){
        if (props.dataType === 'DIY') {
          _this.$Modal.confirm({
            title: '确认',
            content: '确定修改签约人信息吗？',
            okText: '是',
            cancelText: '否',
            onOk: () => {
              cb(true)
            }
          });
        } else {
          _this.$Modal.confirm({
            title: '确认',
            content: '是否将该签约主体的签约人同步至所有签约文件？',
            okText: '是',
            cancelText: '否',
            onOk: () => {
              cb(true)
            },
            onCancel: () => {
              cb(false)
            }
          });
        }
      }else{
        cb(false)
      }
    }
  })
}

const addMainSignInfo = () => {
  // 新增签约主体方法
  // 新增详情数据的页面先添加进来
  openMainSignInfoModal('新增签约主体', 'add')
}

const editMainSignInfo = () => {
  debugger;
  // 修改签约主体方法
  openMainSignInfoModal('修改签约主体', 'add', insThis.voList.getSelectedRows()[0].contractDocSignatoryId)
}

//预览签章
const previewEsignPosition = () => {
  openESignDragSign(true)
}

//配置签章
const setEsignPosition = () => {
  openESignDragSign(false)
}

const openESignDragSign = (isView) => {
  let extParam = {}
  if( props.isManualUpload==='N' ){
    const fileNameSplit = props.fileName?.split('.') || []
    const fileType = fileNameSplit.length>0?fileNameSplit[fileNameSplit.length-1]:null
    const pdfUrl = _this.$rest.getRequestURL(`/contractIssue/showFile/${props.fileId}/${fileType}`, false, props.contextPath);
    extParam = {pdfUrl}
  }else{
    extParam = { baseFileId: props.baseFileId }
  }
  const info={
    contractDocumentId:props.contractDocumentId,     
    context: props.contextPath,
    isView,
    custUpload: props.isManualUpload,//自定义上传文件:Y,否则是根据模板生成
    ...extParam,
    noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));

}

const deleteMainSignInfo = () => {
  insThis.voList.deleteRows(insThis.voList.getSelectedRows())
  .then(()=>{
    tableRefresh()
  })
}

const openMainSignInfoModal = (title, operation, contractDocSignatoryId = null) => {
  debugger;
  _this.$openModal(<ContractConfig contractDocumentId={props.contractDocumentId} contractDocSignatoryId={contractDocSignatoryId} contractApplyId={props.contractApplyId} operation={operation} contextPath={props.contextPath}/>, {
    title,
    defaultButton: true,
    operation,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      component.save().then(res => {
        modal.close()
        tableRefresh()
      }).catch(err => {
        console.error(err)
        but.setDisabled(false)
      })
    },
    onCancel: (modal, component) => {
    }
  })
}

const tableRefresh = () => {
  insThis.voList.refresh()
  props.tableRefresh && props.tableRefresh()
}

const _renderTrainManager = () => {
  return (
    <div>
      <Row>
        <Col span={24}>
          <DataTable
            dataFormId="contractissue-ContractSignConfigList"
            formReady={formReady}
            params={state.extParams}
            selectionType='multiple'
            showTotal
            contextPath={props.contextPath}
          />
        </Col>
      </Row>

    </div>
  )
}
</script>
<style lang="less"></style>
