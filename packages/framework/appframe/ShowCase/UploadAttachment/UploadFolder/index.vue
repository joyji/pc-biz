<!--
 * @Author: xhan4
 * @Date: 2022-04-07 15:55:58
 * @LastEditTime: 2023-12-07 18:34:43
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: UploadFolder
-->
<template>
  <component :is="_renderUploadFolder"/>
</template>
<script lang="jsx" setup>
import {Download, Dropdown, Menu, Upload} from "@amix/components"
import {Card} from 'ant-design-vue'
// import { getFileIcon, getFileSuffix } from '@/components/fileTree/CloudComm'
import {cache, listener} from '@amix/tools'
import AddFolderModal from './AddFolderModal.vue'
import EditFolderModal from './EditFolderModal.vue'


const {addBodyEventListener, removeBodyEventListener} = listener

let _this  = getCurrentInstance().proxy
const state = reactive({
  uuid: '',
  cardVisible: false,
  folderList: []
})
_this.click = 'click'
_this.rClick = 'rClick'

const beforeUpload = () => {
  if (_this.upload) {
    _this.upload.state.action = `/showcase/netDiskController/uploadAndCreateFile/${_this.objectId}/${_this.objectType}/${_this.groupCode}/${getUrl()}`
  }
}
const beforeUploadFolder = () => {
  if (_this.uploadFolder) {
    _this.uploadFolder.state.action = `/showcase/netDiskController/uploadAndCreateFile/${_this.objectId}/${_this.objectType}/${_this.groupCode}/${getUrl()}`
  }
}
onMounted(() => {
  addBodyEventListener(_this.click, handleCardVisible, 'click')
  addBodyEventListener(_this.rClick, handleCardVisible, 'contextmenu')
})

const uploadMount = (value) => {
  _this.upload = value.getInstance()
}
const uploadFolderMount = (value) => {
  _this.uploadFolder = value.getInstance()
}
onBeforeUnmount(() => {
  removeBodyEventListener(_this.click)
  removeBodyEventListener(_this.rClick)
})

const handleCardVisible = () => {
  if (state.cardVisible) {
    state.cardVisible = false
  }
}
const formatFileName = (text) => {
  const fileType = text.substring(text.lastIndexOf('.') + 1)
  // const suffix = fileType && getFileSuffix(fileType)
  // return <span><img src={getFileIcon(suffix)} style={{ width: '16px', marginBottom: '4px' }} /> {text}</span>  todo
  return <span>{text}</span>
}
const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addTemplate([
    <Dropdown
        overlay={
          <Menu class="upload-folder-menu">
            <Menu.Item key="1">
              <Upload
                  beforeUpload={beforeUpload}
                  onChange={uploadFile}
                  name="上传文件"
                  didMount={uploadMount}
              />
            </Menu.Item>
            <Menu.Item key="2">
              <Upload
                  beforeUpload={beforeUploadFolder}
                  onChange={uploadFile}
                  didMount={uploadFolderMount}
                  name="上传文件夹"
                  directory={true}
              />
            </Menu.Item>
          </Menu>}
    >
      <Button id="upload-btn-last">
        <Icon type="upload"/>上传
      </Button>
    </Dropdown>
  ])
  _this.voList.setColumnTemplate('fileName', (text, record, i) => {
    return (
        <div>{record.isFile === 'false' ?
            /* <span><img src={getFileIcon('folder')} style={{ width: '16px', marginBottom: '4px' }} /> {text}</span>  todo*/
            <span>{text}</span>
            : formatFileName(text)}</div>)
  })
  _this.voList.addButton([{ // 添加按钮
    name: '新建文件夹',
    onClick: addFolder,
    icon: 'plus'
  }, {
    name: langData.base.appframe.common.download,
    onClick: downLoadFiles
  }, {
    name: langData.base.appframe.common.delete,
    onClick: deleteFiles,
    style: {color: 'red'}
  }])
}

const uploadFile = (fileStatus) => {
  if (fileStatus === 'done') {
    _this.$Message.info(langData.base.appframe.common.uploadSuccessful)
    _this.voList.refresh()
  } else if (fileStatus === 'uploading') {
  } else {
    _this.$Message.info(langData.base.appframe.common.uploadFailed)
    _this.voList.refresh()
  }
}

const addFolder = () => {
  _this.$openModal(<AddFolderModal/>, {
    defaultButton: true,
    title: '新增文件夹',
    width: '40%',
    operation: 'add',
    onOk: (modal, component, btn) => {
      btn.setLoading(false)
      _this.voList.invoke('createFolder', {
        folderName: component.state.value,
        fileShowPath: getUrl(),
        objectId: _this.objectId,
        objectType: _this.objectType,
        groupCode: _this.groupCode
      }).then((result) => {
        if (result === -1) {
          _this.$Message.info('当前路径已存在该文件夹')
          modal.close()
          _this.voList.refresh()
        } else {
          _this.$Message.info(langData.base.appframe.common.uploadSuccessful)
          modal.close()
          _this.voList.refresh()
        }
      })
    },
    onCancel: (a, b) => {
    }
  })
}

const editFolder = (row) => {
  _this.$openModal(<EditFolderModal/>, {
    defaultButton: true,
    title: '文件重命名',
    width: '40%',
    operation: 'add',
    onOk: (modal, component, btn) => {
      btn.setLoading(false)
      _this.voList.invoke('editFileName', {
        newFileName: component.state.value,
        oldFileName: row.fileName,
        isFile: row.isFile,
        fileShowPath: row.fileShowPath,
        netDiskFileId: row.netDiskFileId,
        filePathId: row.filePathId
      }).then((result) => {
        modal.close()
        _this.voList.refresh()
      })
    },
    onCancel: (a, b) => {
    }
  })
}

const downLoadFiles = () => {
  const rows = _this.voList.getSelectedRows()
  if (rows.length !== 0) {
    const fileNames = []
    const fileShowPaths = []
    for (const i in rows) {
      if (typeof (rows[i].itemId) === 'undefined') {

      } else {
        fileNames.push(rows[i].fileName)
        fileShowPaths.push(rows[i].fileShowPath)
      }
    }
    _this.$rest.download('/showcase/netDiskController/batchDownload', 'post', {
      fileNames,
      fileShowPaths
    })
  } else {
    _this.$Message.info('未选择文件！')
  }
}

const downloadRowFile = () => {
  const row = _this.rcSelectedRows
  const fileNames = []
  const fileShowPaths = []
  fileNames.push(row.fileName)
  fileShowPaths.push(row.fileShowPath)
  return new Promise((res, rej) => {
    if (!row.itemId) {
      rej()
    } else {
      _this.$rest.download('/showcase/netDiskController/batchDownload', 'post', {
        fileNames,
        fileShowPaths
      })
    }

  })
}

const deleteFiles = () => {
  const rows = _this.voList.getSelectedRows()
  if (rows.length !== 0) {
    _this.$Modal.confirm({
      title: langData.base.appframe.common.deleteConfirm,
      content: `${langData.base.appframe.common.areYouSureToDeleteName}`,
      onOk: () => {
        _this.voList.deleteRows(rows).then((ret) => {
          console.log(ret)
        })
      },
      onCancel: () => {

      }
    })
  } else {
    _this.$Message.info('未选择文件！')
  }
}

const beforeDownloadFile = (row) => {
  return new Promise((res, rej) => {
    if (!row.fileId) {
      rej()
    } else {
      _this.$rest.get(`/common/FileOperateController/uuid/${row.fileId}`)
          .then((data) => {
            res({action: `/common/FileOperateController/downloadFile/${data}`})
          }).catch((error) => {
        rej()
        _this.$Message.error(langData.base.appframe.common.fileExpired)
      })
    }

  })
}

const handleRightClick = (event, record) => {
  const clientHeight = document.body.clientHeight
  const clientWidth = document.body.clientWidth
  const node = event.target.closest('.ant-table-row');
  const buttons = event.target.closest('.ro-data-table').previousElementSibling;
  const cardHeight = _this.card.offsetHeight;
  const menuType = cache.getCache('menuType')
  let leftMenu = 0
  let cardWidth = 0
  _this.rcSelectedRows = record
  state.cardVisible = true
  _this.isFolder = record.isFile === 'false';
  if (menuType === 'navTree' || menuType === 'megaTree') {
    leftMenu = -250
  }
  _this.isFolder ? cardWidth = 104 : cardWidth = 76
  if (event.clientY + cardHeight > clientHeight) {
    _this.card.style.top = node.offsetTop + buttons.offsetHeight - cardHeight + 40 + 'px'
  } else {
    _this.card.style.top = node.offsetTop + buttons.offsetHeight + 'px'
  }
  if (event.clientX + cardWidth > clientWidth - 20) {
    _this.card.style.left = event.clientX - cardWidth - 20 + leftMenu + 'px'
  } else {
    _this.card.style.left = event.clientX + leftMenu + 'px'
  }
}

const openRowFile = () => {
  const row = _this.rcSelectedRows
  const {folderList} = toRefs(state)
  if (_this.isFolder) {
    state.folderList.push(row)
    state.folderList = folderList.value
  }
  // const { flexTabs } = this.props;
  // const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${row.fileId}`);
  // flexTabs.open(langData.base.app.meeting.eyeFileInfoOnline, `ShowCase/Office/PDFViewerCase`, { url: fileUrl });
}

const editRowFile = () => {
  const row = _this.rcSelectedRows
  editFolder(row)
}

const deleteRowFile = () => {
  const row = _this.rcSelectedRows
  _this.$Modal.confirm({
    title: langData.base.appframe.common.deleteConfirm,
    content: `${langData.base.appframe.common.areYouSureToDeleteName.replace('{name}', row.name)}`,
    onOk: () => {
      _this.voList.deleteRows([row]).then((ret) => {
        console.log(ret)
      })
    },
    onCancel: () => {

    }
  })
}

const handleBreadCrumbClick = (item) => {
  const {folderList} = toRefs(state);
  const folderListLength = folderList.length
  if (item === 'index') {
    state.folderList = []
    _this.$Message.info('返回全部文件')
  } else {
    for (let i = 0; i < folderListLength; i++) {
      if (folderList.value[i].fileShowPath === item.fileShowPath) {
        folderList.value.splice(i + 1, folderListLength - i)
        break
      }
    }
    state.folderList = folderList.value
    _this.$Message.info(`进入文件夹${item.fileName}`)
  }
}

const getUrl = () => {
  let url = ''
  if (state.folderList.length === 0) {
    url = '*'
  } else {
    for (let i = 0; i < state.folderList.length; i++) {
      url = url + '*' + state.folderList[i].fileName
    }
  }
  return url
}
const _renderUploadFolder = () => {
  _this.objectId = 5112
  _this.objectType = 'NETDISK'
  _this.groupCode = 'NETDISK'
  return (
      <div style={{position: 'relative'}} class="upload-folder-container">
        <DataTable
            dataFormId={'common-WebDiskFileList'}
            params={{
              objectId: _this.objectId,
              objectType: _this.objectType,
              groupCode: _this.groupCode,
              fileShowPath: getUrl()
            }}
            formReady={formReady}
            showPagination={false}
            pageSize={999}
            rightClick={handleRightClick}
            selectionType='multiple'
            breadCrumbVisible={true}
            breadCrumbList={state.folderList}
            breadCrumbClick={handleBreadCrumbClick}
            ref={inst => _this.datatb = inst}
        />
        <div ref={instance => _this.card = instance}
             style={{display: state.cardVisible ? '' : 'none', position: 'absolute', zIndex: 100}}>
          <Card size="small" hoverable>
            {_this.isFolder &&
            <div class="card-item" onClick={openRowFile}><span><Icon type="folder-open"/>&nbsp;打开</span></div>}
            <div class="card-item" onClick={editRowFile}><Icon type="Icon-Btn-Edit"/>&nbsp;编辑</div>
            <div class="card-item-download">
              <Download
                  action={`/common/FileOperateController/downloadFile/${state.uuid}`}
                  beforeDownload={() => downloadRowFile()}
                  name={_this.isFolder ? '打包下载' : '下载'}
              />
            </div>
            <div class="card-item" onClick={deleteRowFile}><Icon type="Icon-Btn-Delete1"/>&nbsp;删除</div>
          </Card>
        </div>
      </div>
  )
}
</script>
<style lang="less">
@import url('../style/index.less');
</style>
