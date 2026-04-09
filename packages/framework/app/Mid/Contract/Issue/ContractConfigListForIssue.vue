<template>
  <component :is="_renderTrainManager" />
</template>

<script lang="jsx" setup>

import ContractConfigForIssue from './ContractConfigForIssue.vue';
import ContractDocumentSign from './document/ContractDocumentSign.vue';
import SignerInfo from './ContractSignInfo.vue';
import {openModal} from "@amix/components";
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
    }, {
      name: '配置签章',
      type: 'primary',
      onClick: () => setEsignPosition()
    }, {
      name: '修改',
      type: 'primary',
      icon: 'Icon-Btn-Add-2',
      selectBind: true,
      onClick: () => editMainSignInfo()
    }, {
      selectBind: true,
      name: '删除',
      type: 'danger',
      onClick: () => deleteMainSignInfo()
    }, {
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
        _this.$rest.post(`/contractIssue/checkOtherSignDoc`,{
          'custId' :compnent.getInfo().getValue('custId'),
          'contractApplyId':props.contractApplyId,
          'contractDocSignatoryId':selectedRows[0].contractDocSignatoryId,
          'signerName':selectedRows[0].signerName,
          'receiverContact':selectedRows[0].receiverContact
        },undefined,"mid").then((res1) => {
          if(res1.data){
            _this.$Modal.confirm({
              title: '确认',
              content: '是否将该签约人信息同步至其签约主体的所有签约文件？',
              okText: '是',
              cancelText: '否',
              onOk: () => {
                cb(true)
              },
              onCancel: () => {
                cb(false)
              }
            });
          }else{
            cb(true)
          }
        }).catch(e=>{
          _this.$Message.error("判断签约人的签约主体是否存在其他签约文件发生错误！");
        });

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
  _this.$openModal(<ContractConfigForIssue contractDocumentId={props.contractDocumentId} contractDocSignatoryId={contractDocSignatoryId} contractApplyId={props.contractApplyId} operation={operation} contextPath={props.contextPath}/>, {
    title,
    defaultButton: true,
    operation,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      _this.$rest.get(`/contractIssue/checkOrganizeSign/${component.getInfo().getValue('custId')}/${props.contractDocumentId}`,{},undefined,"mid").then((res1) => {
        const cb = () => {
          component.save().then(res => {
            modal.close()
            tableRefresh()
          }).catch(err => {
            console.error(err)
            but.setDisabled(false)
          })
        }
        if (res1.data) {
          cb()
        } else {
          if (!component.getInfo().getValue('signPointType') === 'ORGANIZE') {
            _this.$Message.warn("该签约主体必须维护一条企业签章信息，请维护。");
          } else {
            cb()
          }
        }

      }).catch(e=>{
        _this.$Message.error("校验该签约主体的企业签章信息发生错误！");
      });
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
