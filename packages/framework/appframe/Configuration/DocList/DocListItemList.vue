<template>
  <component :is="_renderDocListItemList"/>
</template>

<script lang="jsx" setup>
import {Download} from "@amix/components"
import DocListItemInfo from './DocListItemInfo'
import DoclistItemPropertyList from './DoclistItemPropertyList'


let _this  = getCurrentInstance().proxy
const props = defineProps({
  doclistCode: String
})
const attrs = useAttrs()

_this.rDoclistCode = props.doclistCode

const formReady = (voList) => {
  _this.voList = voList
  // if(_this.$cache.getUser().code==='zhaolong'){
    _this.voList.addButton([{
    name: langData.base.appframe.configuration.add,
    icon: 'Icon-Btn-Add-2',
    type: 'primary',
    onClick: openItemInfo
  }, {
    selectBind: true,
    danger: true,
    name: langData.base.appframe.configuration.delete,
    onClick: deleteItem
  }])
  // }
  _this.voList.addButton([{
      selectBind: true,
      type: 'primary',
      name: '属性配置',
      onClick: propertySet
  }
  ])
  _this.voList.setColumnTemplate('operation', (text, record, i) => {
    return (
        <div>
          <Icon type="Icon-Btn-Details" disable={!record.fileId}
                onClick={() => eyePreviewFile(record)}/>
          <Download
              action={`/common/FileOperateController/downloadTplFile/${record.fileId}`}
              disabled={!record.fileId}
              buttonType={'a'}
          />
          <Icon type="Icon-Btn-Delete1" disable={!record.fileId}
                onClick={() => deleteItem(record)}/>
          <Upload
              action={`/common/FileOperateController/uploadFileModel/${record.itemId}`}
              onChange={uploadFile}
              buttonType={'a'}
          />
        </div>
    )
  })
}

const dataReady = (api) => {
  _this.voList.setColumnTemplate('itemName', (text, record, i) => {
    return (<a onClick={() => editItemInfo(record)}>{text}</a>)
  })
}

const openItemInfo = () => {
  openItemInfoModal(null, '新增文件')
}

const editItemInfo = (record) => {
  const itemCode = record.itemCode
  openItemInfoModal(itemCode, '编辑文件')
}

const propertySet = () => {
    const row = _this.voList.getSelectedRow();
    if (!row) {
        _this.$Message.error('请选择一条记录');
        return;
    }

    _this.$openModal(<DoclistItemPropertyList/>,{
        title: '属性配置列表',
        width: '80%',
        doclistCode: row.doclistCode,
        itemId: row.itemCode,
    });

}

const openItemInfoModal = (itemCode, title) => {
  _this.$openModal(<DocListItemInfo itemCode={itemCode} {...props} {...attrs}/>, {
    title,
    doclistCode: props.doclistCode,
    defaultButton: true,
    edit: itemCode === null,
    itemCode,
    refresh: tableRefresh,
    onOk: (a, b, btn) => {
      b.docListItemInfoSave((err, value) => {
        if (!err) {
          tableRefresh();
          a.close();
        }
        btn.setLoading(false)
      })
    },
    onCancel: (a, b) => {
    }
  })
}

const deleteItem = () => {
  const selectedRows = _this.voList.getSelectedRows()
  const itemName = selectedRows[0].itemName
  _this.$Modal.confirm({
    title: langData.base.appframe.configuration.deleteConfirm,
    content: langData.base.appframe.configuration.areYouSureToDelete.replace('{name}', itemName),
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const eyePreviewFile = (record) => {
  const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showTplFile/${record.fileId}`)
  _this.$flexTabs.open(`在线查看-${record.name}`, 'ShowCase/Office/PDFViewerCase', {url: fileUrl})
}

const uploadFile = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Message.info('上传成功！')
    tableRefresh()
  } else if (fileStatus === 'uploading') {
    console.log('uploading')
  } else {
    _this.$Message.info('上传失败！')
  }
}

const tableRefresh = () => {
  _this.voList.refresh()
}

const _renderDocListItemList = () => {
  return (
      <div>
        <DataTable
            dataFormId="configuration-DocListItemList"
            params={{doclistCode: props.doclistCode}}
            formReady={formReady}
            dataReady={dataReady}
        />
      </div>
  )
}
</script>
<style lang="less">

</style>
