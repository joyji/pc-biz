<template>
  <component :is="renderContractDocItemList"/>
</template>

<script lang="jsx" setup>
import {Download} from "@amix/components"
import ContractDocItemInfo from './ContractDocItemInfo'
import FileHistory from '../../Common/FileHistory'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  doclistCode: String
})
_this.roDoclistCode = null
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    type: 'primary',
    onClick: openContractDocItemInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteContractDocItemInfo
  }])

  const column = {
    title: langData.base.appframe.configuration.operation,
    key: 'buttonComponent',
    sortCode: '2000',
    width: 80,
    render: (text, record, index) => {
      return (<div style={{
        textAlign: 'center',
        display: 'flex',
        flexDirection: 'row',
        justifyContent: 'space-around'
      }}>
        <Upload
            action={`/common/FileOperateController/uploadTplFile/${record.itemCode}/CONF_DOCLIST_ITEM/${record.fileId}`}
            onChange={uploadFile}
            name={''}
            buttonType={'a'}
        />
        <Download
            action={`/common/FileOperateController/downloadTplFile/${record.fileId}`}
            name={''}
            beforeDownload={() => beforeDownloadFile(record)}
            buttonType={'a'}
        />
      </div>)
    }
  }
  _this.voList.addColumn(column)

  _this.voList.setColumnTemplate('versionCode', (text, record, i) => {
    return (<a onClick={() => viewHistory(record.fileId)}>{text}</a>)
  })
}

const viewHistory = (fileId) => {
  if (!fileId) {
    _this.$Message.info(langData.base.appframe.configuration.pleaseUploadFile)
    return false
  }

  _this.$openModal(<FileHistory fileId={fileId}/>, {
    title: langData.base.appframe.configuration.checkAttachmentVersionHistory,
    defaultButton: false
  })
}

const uploadFile = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Message.info(langData.base.appframe.configuration.uploadSuccessful)
    tableRefresh()
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Message.info(langData.base.appframe.configuration.uploadFailed)
  }
}

const beforeDownloadFile = (row) => {
  if (!row.fileId) {
    _this.$Message.info(langData.base.appframe.configuration.pleaseUploadFile)
    return false
  }
}

const dataReady = (api) => {
  _this.voList = api
  _this.voList.setColumnTemplate('itemName', (text, record, i) => {
    return (<a onClick={() => editContractDocItemInfo(record)}>{text}</a>)
  })
}

const openContractDocItemInfo = () => {
  openContractDocItemInfoModal(null, langData.base.appframe.configuration.addContractTemplateSubsidiaryItem, 'add')
}

const editContractDocItemInfo = (row) => {
  const itemCode = row.itemCode
  openContractDocItemInfoModal(itemCode, langData.base.appframe.configuration.checkContractTemplateDetailItems, 'edit')
}

const openContractDocItemInfoModal = (itemCode, title, operation) => {
  _this.$openModal(<ContractDocItemInfo/>, {
    title,
    itemCode,
    doclistCode: _this.roDoclistCode,
    defaultButton: true,
    operation,
    refresh: tableRefresh,
    langData,
    onOk: (a, b) => {
      b.ContractDocItemInfoSave((err, value) => {
        if (!err) {
          a.close()
        }
      })
    }
  })
}

const deleteContractDocItemInfo = () => {
  const selectedRows = _this.voList.getSelectedRows()
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: `${langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', selectedRows[0].itemName)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    }
  })
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const renderContractDocItemList = () => {
  _this.roDoclistCode = props.doclistCode
  return (
      <div>
        <Row>
          <Col span={24}>
            <DataTable
                dataFormId="configuration-ContractDocItemList"
                params={{doclistCode: _this.roDoclistCode}}
                formReady={formReady}
                dataReady={dataReady}
            />
          </Col>
        </Row>
      </div>
  )
}

</script>
<style lang="less">

</style>
