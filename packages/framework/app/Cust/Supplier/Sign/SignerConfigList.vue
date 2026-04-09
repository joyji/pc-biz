<template>
  <component :is="render"/>
</template>

<script lang="jsx" setup>

import SignerConfigInfo from './SignerConfigInfo.vue'

let _this  = getCurrentInstance().proxy

const props = defineProps({
  contractId: String,
  lastBaseFileId: String,
  custId : String
})
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: '新增签约主体',
    type: 'primary',
    icon: 'Icon-Btn-Add-2',
    onClick: () => addMainSignInfo()
  }, {
    selectBind: true,
    name: '配置签章',
    onClick: () => configSign()
  }, {
    selectBind: true,

    name: '删除',
    onClick: () => deleteMainSignInfo()
  }])
  _this.voList.setColumnTemplate('operation', (text, record) => {
    return <div>
      <a onClick={() => updateMainSignInfo(record)}>
        修改
      </a>
      <span style="width: 10px; display : inline-block;"></span>
      <a onClick={() => previewSignature(record)}>
        预览签章
      </a>
    </div>
  });
}

const addMainSignInfo = () => {
  _this.$openModal(<SignerConfigInfo contractId={props.contractId} custId={props.custId} operation={'add'} />, {
    title,
    defaultButton: true,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      component.save().then(res => {
        modal.close()
        _this.voList.refresh()
      }).catch(err => {
        console.error(err)
        but.setDisabled(false)
      })
    },
    onCancel: (modal, component) => {
    }
  })
}

const configSign = () => {
  const pdfUrl=_this.$rest.getRequestURL(`/contractIssue/showFile/${props.lastBaseFileId}`, false, 'mid');
  let  info={
      contractDocumentId:props.contractId,
      context:'mid',
      isView:false,
      custUpload:'N',//自定义上传文件:Y,否则是根据模板生成
      pdfUrl:pdfUrl,
      noMenu:true
  }
  const paramStr = btoa(encodeURIComponent(JSON.stringify(info))); 
  window.open(_this.$rest.getLocationURL(`/#/Mid/ESign/DragSign?${paramStr}`));
}
const deleteMainSignInfo = () => {
  // 删除方法
}
const updateMainSignInfo = () => {
  // 修改签约主体方法
}
const previewSignature = () => {
  // 预览签章方法
}


const openMainSignInfoModal = (title, operation) => {
  // const selectedRows = _this.voList.getSelectedRows()
  // const userId = selectedRows[0] && selectedRows[0].userId
  const userId = '222';
  _this.$openModal(<SignerConfigInfo userId={operation === 'edit' ? userId : null}/>, {
    title,
    defaultButton: true,
    operation,
    userId: operation === 'edit' ? userId : null,
    refresh: tableRefresh,
    onOk: (modal, component, but) => {
      component.contractFileInfoSave((err, value) => {
        if (!err) {
          modal.close()
        } else {
          but.setDisabled(false)
        }
      })
    },
    onCancel: (modal, component) => {
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const render = () => {
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="supplier-SignerConfigList"
                formReady={formReady}
                contextPath={'cust'}
                params={{contractId: props.contractId}}
            />
          </Col>
        </Row>

      </div>
  )
}
</script>
<style lang="less">

</style>
