<template>
   <component :is="_renderFileTree"/>
</template>
<script setup lang="jsx">
import {Card, Col, Input, Row, Tree} from 'ant-design-vue'
import {DataTable, Download, Icon, Iframe, Message, Upload} from '../index'
import {cache, deepCopy, listener} from "@amix/tools"
import {getFileIcon, getFileSuffix} from './CloudComm'
// import VideoPlayer from './VideoPlayer';
import AudioPlayer from './AudioPlayer'
import ToolBar from './ToolBar'
import NodeTable from './NodeTable'
import {getCurrentInstance} from 'vue'
import {getComponentLangData} from '../../utils/lang'

const COMPONENT_NAME = 'RoFileTree'
defineOptions({
  name: COMPONENT_NAME,
})
const { _prefix } = inject('GLOBAL_CONFIG', {})
const { addBodyEventListener, addOnResize, removeBodyEventListener } = listener
const _this = getCurrentInstance().proxy
const props = defineProps({
  treeSpan: {
    type: Number,
    default: 4
  },
  detailSpan: {
    type: Number,
    default: 20
  },
  prefix: {
    type: String,
    default: 'ro'
  },
  editMode: {
    type: Boolean,
    default: false
  },
  getDataUrl: String,
  fileTreeId: String,
  type: String,
  uploadUrl: String,
  moveSubCatalog: String,
  moveCatalogBefore: String,
  moveCatalogAfter: String,
  catalogId: String,
  targetCatalogId: String,
  objectType: String,
  groupCode: String,
  getAnnexListByCatalogIdUrl: String,
  addCatalogUrl: String,
  newCatalogName: String,
})
const state = reactive({
  cardTitle: '',
  cardKey: '',
  menuVisible: false,
  dataSource: [],
  selectedKeys: [],
  fileOption: false, // 是否是文件夹
  clientWidth: document.body.clientWidth
})
_this.click = 'click'
_this.rightClick = 'rightClick'
_this.current = '' // 拖拽的当前节点
_this.targetTreeData = '' // 目标树节点
_this.forbidDrag = false // 禁止拖拽
_this.roObjectType = props.objectType
_this.roGroupCode = props.groupCode
let removeOnResize
onMounted(() => {
  addBodyEventListener(_this.click, _handleMenuVisible, 'click')
  addBodyEventListener(_this.rightClick, _handleMenuVisible, 'contextmenu')
  removeOnResize = addOnResize(_handleResize, true)
  _getData()
})
onBeforeUnmount(() => {
  removeOnResize()
  removeBodyEventListener(_this.click)
  removeBodyEventListener(_this.rightClick)
})

const _getData = (key) => {
  props.getDataUrl && _this.$rest.get(`${props.getDataUrl}/${props.fileTreeId}`).then(res => {
    const data = _structNode(res)
    const selectedKeys = key || data[0].key
    state.dataSource = data
    state.selectedKeys = [selectedKeys]
  }).catch(err => console.log(err))
}

const _structNode = (data) => {
  for (let i = 0; i < data.length;) {
    data[i] = {
      ...data[i],
      key: data[i].catalogId,
      title: data[i].catalogName,
      children: data[i].subCatalogList.length > 0 ? data[i].subCatalogList : '',
      switcherIcon: data[i].isFile === 'Y' && data[i].subCatalogList.length === 0 && props.type === 'folder'
        ? <img src={getFileIcon(data[i].fileType.substr(1))} style={{ width: '16px', marginBottom: '4px' }} />
        : ''
    }
    if (data[i].children) {
      _structNode(data[i].children)
    }
    i++
  }
  return data
}

const _onDrop = (info) => {
  const dropKey = info.node.props.eventKey
  const dragKey = info.dragNode.props.eventKey
  const dropPos = info.node.props.pos.split('-')
  const dropPosition = info.dropPosition - Number(dropPos[dropPos.length - 1])
  const data = (state.dataSource)
  const dragNode = _handleDragNode(data, dragKey)
  if (dragNode) {
    const newData = _resetData(data, dropKey, dragNode[0], dropPosition)
    if (_this.forbidDrag) return
    if (dropPosition === -1) {
      props.moveCatalogBefore && _this.$rest.post(props.moveCatalogBefore, {
        [props.catalogId]: dragKey,
        [props.targetCatalogId]: dropKey
      })
    } else if (dropPosition === 0) {
      props.moveSubCatalog && _this.$rest.post(props.moveSubCatalog, {
        [props.catalogId]: dragKey,
        [props.targetCatalogId]: dropKey
      })
    } else if (dropPosition === 1) {
      props.moveCatalogAfter && _this.$rest.post(props.moveCatalogAfter, {
        [props.catalogId]: dragKey,
        [props.targetCatalogId]: dropKey
      })
    }
    state.dataSource = newData
  }
}

// 拖拽后生成新的节点
const _resetData = (data, to, node, position) => {
  for (let i = 0; i < data.length;) {
    if (data[i].key === to) {
      switch (position) {
        case -1:
          data.splice(i, 0, node)
          _this.forbidDrag = false
          return data
        case 1:
          data.splice(i + 1, 0, node)
          _this.forbidDrag = false
          return data
        case 0:
          // 如果是文件，则禁止拖动到里面
          if (data[i].isFile === 'Y' && !data[i].children && props.type === 'folder') {
            Message.error('禁止拖动到文件里面')
            _this.forbidDrag = true
            return null
          }
          _this.forbidDrag = false
          Array.isArray(data[i].children) ? data[i].children.push(node) : data[i].children = [node]
          return data
        default:
          _this.forbidDrag = false
          return data
      }
    } else {
      if (!data[i].children) {
        i++
      } else {
        _resetData(data[i].children, to, node, position)
        i++
      }
    }
  }
  return data
}

const _handleDragNode = (data, from) => {
  for (let i = 0; i < data.length;) {
    if (data[i].key === from) {
      _this.current = data.splice(i, 1)
      break
    } else {
      if (!data[i].children) {
        i++
      } else {
        _handleDragNode(data[i].children, from)
        i++
      }
    }
  }
  return _this.current
}

const _handleResize = () => {
  if (state.clientWidth !== document.body.clientWidth) {
    state.clientWidth = document.body.clientWidth
  }
}

const _handleMenuVisible = () => {
  const rightClickNode = document.querySelectorAll('.rightClick')
  rightClickNode.forEach(item => item.classList.remove('rightClick'))
  if (state.menuVisible) { state.menuVisible = false }
}

const _handleTreeSelect = (selectedKeys, { selected, selectedNodes, node, event }) => {
  if (selected) {
    state.selectedKeys = selectedKeys
  }
}

// 显示右击菜单
const _showRightMenu = ({ event, node }) => {
  console.log('===', node)
  event.persist()
  const { title, eventKey, relatedFileId } = node.props
  const clientHeight = document.body.clientHeight
  event.target.classList.add('rightClick')
  state.cardTitle = title
  state.cardKey = eventKey
  state.menuVisible = props.editMode && true
  state.fileOption = node.props.isFile !== 'Y' || node.props.children.length > 0
  state.relatedFileId = relatedFileId
  nextTick(() => {
    if (event.clientX + _this.menu.offsetWidth > _this.rightBox.offsetParent.offsetLeft) {
      _this.menu.style.left = _this.rightBox.offsetParent.offsetLeft - _this.menu.offsetWidth - 4 + 'px'
    } else {
      _this.menu.style.left = event.target.offsetLeft + event.target.offsetWidth + 4 + 'px'
      if (parseInt(_this.menu.style.left) + _this.menu.offsetWidth > _this.rightBox.offsetParent.offsetLeft) {
        _this.menu.style.left = _this.rightBox.offsetParent.offsetLeft - _this.menu.offsetWidth - 4 + 'px'
      }
    }
    if (props.type === 'folder') {
      if (event.clientY + _this.menu.offsetHeight > clientHeight) {
        _this.menu.style.top = (event.clientY - _this.menu.offsetHeight - 112) < 0 ? 0 : event.clientY - _this.menu.offsetHeight - 112 + 'px'
      } else {
        _this.menu.style.top = (event.clientY - 112) < 0 ? 0 : event.clientY - 112 + 'px'
      }
    } else {
      const menuHeight = _this.menu.offsetHeight
      const targetOffsetTop = event.target.offsetTop
      const targetOffsetHeight = event.target.offsetHeight

      if (event.clientY + menuHeight > clientHeight) {
        const top = Math.max(targetOffsetTop + targetOffsetHeight - menuHeight, 0)
        _this.menu.style.top = `${top}px`
      } else {
        const top = Math.max(targetOffsetTop, 0)
        _this.menu.style.top = `${top}px`
      }
    }
  })
}

// 增删改树节点
const _generateNode = (type, data, value, child) => {
  for (let i = 0; i < data.length;) {
    if (data[i].key === state.cardKey) {
      if (type === 'add' || type === 'upload') {
        if (child || type === 'upload') {
          Array.isArray(data[i].children)
            ? data[i].children.push({
              title: value,
              key: value + Math.uuid()
            })
            : data[i].children = [{
              title: value,
              key: value + Math.uuid()
            }]
        } else {
          data.splice(i + 1, 0, {
            title: value,
            key: value + Math.uuid()
          })
        }
      } else if (type === 'edit' || type === 'reUpload') {
        data[i].title = value
      } else if (type === 'delete') {
        data.splice(i, 1)
      }
      break
    } else {
      if (!data[i].children) {
        i++
      } else {
        _generateNode(type, data[i].children, value, child)
        i++
      }
    }
  }
  return data
}
const _addTable = (e, type, child) => {
  let url
  const data = deepCopy(state.dataSource)
  const getTitle = (type, child) => {
    switch (type) {
      case 'add':
        return child ? '新增子列表' : '新增同级列表'
      case 'edit':
        return '编辑列表'
      case 'rename':
        return '重命名'
    }
  }
  _this.$openModal(<NodeTable data={data} cardKey={state.cardKey} type={type} />, {
    title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      const { value, dropKey, dragKey } = com.state
      if (type === 'add') {
        url = child ? state.addSubCatalogUrl : state.addCatalogUrl
      } else if (type === 'edit' || type === 'rename') {
        url = state.updateCatalogUrl
      }
      url && _this.$rest.post(url, {
        [state.catalogId]: state.cardKey,
        [state.newCatalogName]: value,
        pageType: state.fileTreeId
      }).then(() => {
        if (dropKey !== '') {
          state.moveSubCatalog && _this.$rest.post(state.moveSubCatalog, {
            [state.catalogId]: dragKey,
            [state.targetCatalogId]: dropKey
          }).then(() => {
            _getData(state.cardKey)
          })
        } else {
          _getData(state.cardKey)
        }
        value && modal.close()
      })
    }
  })
}

const _uploadFile = (fileStatus) => {
  if (fileStatus === 'done') {
    Message.info('上传成功')
    _this.volist.refresh()
  } else if (fileStatus === 'uploading') {
  } else {
    Message.info('上传失败')
    _this.volist.refresh()
  }
}
const _multipleDownload = () => {
  const dt = _this.volist.getData()
  const arr = []
  for (const i in dt) {
    if (typeof (dt[i].relateFileId) !== 'undefined') {
      arr.push(dt[i].relateFileId)
    }
  }
  _this.$rest.download('/demoCatalogue/batchDownload', 'get', {
    relateFileIds: arr
  })
}
const formReady = (volist) => {
  _this.volist = volist
  _this.volist.addTemplate([<Upload
            key={Math.uuid()}
            action={`/demoCatalogue/uploadCatalogueAnnex/${state.selectedKeys[0]}/${props.fileTreeId}`}
            name={'上传'}
            onChange={_uploadFile}
        />
  ])
  _this.volist.addButton({
    name: '批量下载',
    onClick: _multipleDownload
  })
  const column = {
    title: getComponentLangData().operation,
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
                    <Download
                        action={`/common/FileOperateController/downloadFileByFileId/${record.relateFileId}`}
                        name={''}
                        buttonType={'a'}
                    />
                    <span>
                        <Icon type="Icon-Btn-Delete1"
                            onClick={() => deleteRow(record)} />
                    </span>
                </div>)
    }
  }
  _this.volist.addColumn(column)
  _this.volist.setColumnTemplate('annexName', (text, record, i) => {
    return (<a onClick={() => eyePaymentOneFile(text, record, i)}>{text}</a>)
  })
}
const deleteRow = (record) => {
  props.deleteCatalogUrl && _this.$rest.post(props.deleteCatalogUrl, { catalogId: record.catalogId }).then(() => {
    _getData()
  })
}

const eyePaymentOneFile = (text, record, i) => {
  const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${record.relateFileId}`)
  _this.$flexTabs.open(getComponentLangData().online + `-${record.annexName}`,
    'ShowCase/Office/PDFViewerCase', { url: fileUrl })
}
const _getRelativeUrl = (url) => {
  let realUrl = url
  if (url.startsWith('.')) {
    // 说明文件地址是相对于当前的地址
    const tempUrl = url.replace(/^./g, '')
    realUrl = window.location.origin + tempUrl
  }
  if (!realUrl.includes('X-SESSION-TOKEN')) {
    // 判断是否需要拼接token
    if (realUrl.includes('?')) {
      realUrl = `${realUrl}&${encodeURIComponent(`X-SESSION-TOKEN=${cache.getSessionId()}`)}`
    } else {
      realUrl = `${realUrl}?${encodeURIComponent(`X-SESSION-TOKEN=${cache.getSessionId()}`)}`
    }
  }
  return realUrl
}

// 获取树节点
const _getTreeData = (data, key) => {
  for (let i = 0; i < data.length;) {
    if (data[i].key === key) {
      _this.targetTreeData = data[i]
      break
    } else {
      if (!data[i].children) {
        i++
      } else {
        _getTreeData(data[i].children, key)
        i++
      }
    }
  }
  return _this.targetTreeData
}

const _showFile = (key) => {
  const data = deepCopy(state.dataSource)
  const { fileType, relatedFileId, children, title } = _getTreeData(data, key)
  if (children) return null
  const suffix = fileType && getFileSuffix(fileType.substr(1))
  let source
  switch (suffix) {
    case 'video': {
      const videoUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${relatedFileId}`)
      source = <VideoPlayer src={videoUrl || ''} width={'88%'} />
      break
    }
    case 'music': {
      const audioUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${relatedFileId}`)
      source = <AudioPlayer src={audioUrl || ''} width={'100%'} height={'96%'} name={title} />
      break
    }
    case 'img': {
      const fileUrl = _this.$rest.getRequestURL(`/common/FileOperateController/showFile/${relatedFileId}`)
      source = (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
            <img src={fileUrl || ''} class={`${_prefix}-fileTree-resource-img`} />
          </div>
      )
      break
    }
    case 'pdf':
    case 'word': {
      const fullURL = `${_this.$rest.getRequestURL('/pdfjs-2.2.228/web/viewer.html')}?file=${_getRelativeUrl(`${window.baseUrl}/common/FileOperateController/showFile/${relatedFileId}`)}`
      source = <Iframe url={fullURL} key={key} />
      break
    }
    case null:
      source = null
      break
    default:
      source = <div>该文档类型不支持预览</div>
      break
  }
  return (
    suffix && <>
                <ToolBar
                    key={key + 'toolbar'}
                    suffix={suffix}
                    title={title}
                />
                <section class={`${_prefix}-fileTree-resource`}>
                    {source}
                </section>
            </>

  )
}

const _getTable = (type, keys) => {
  return (
    type === 'folder'
      ? _showFile(keys[0])
      : keys.length > 0 && <DataTable
                    key={keys}
                    dataFormId={'common-FileTreeList'}
                    params={{
                      catalogId: keys[0]
                    }}
                    formReady={formReady}
                />
  )
}
const _deleteTable = () => {
  props.deleteCatalogUrl && _this.$rest.post(props.deleteCatalogUrl, {
    [props.catalogId]: state.cardKey
  }).then(() => {
    _getData()
  })
}
const _handleSearchTree = (value) => {
  _this.serachKey = []
  const data = value && _getParentKey(value, state.dataSource)
  if (data?.length > 0) { state.dataSource = data }
  if (!value) {
    _getData()
  }
}

// 搜索树节点
const _getParentKey = (value, data) => {
  for (let i = 0; i < data.length;) {
    if (data[i].title.includes(value)) {
      _this.serachKey.push(data[i])
      i++
    } else {
      if (!data[i].children) {
        i++
      } else {
        _getParentKey(value, data[i].children)
        i++
      }
    }
  }
  return _this.serachKey
}

const _beforeUpload = (file, fileList) => {
  console.log(file, fileList)
  state.file = file
}
const _handleFileChange = (info, key, isChild) => {
  if (info === 'done') {
    const data = deepCopy(state.dataSource)
    const type = isChild ? 'reUpload' : 'upload'
    const url = isChild ? props.updateCatalogUrl : props.addSubCatalogUrl
    // 如果是文件, 上传的文件覆盖原文件, 否则上传的文件添加到该文件夹里
    state.dataSource = _generateNode(type, data, state.file.name)
    _getData()
  }
}

const _batchDownload = () => {
  const arr = []
  props.getAnnexListByCatalogIdUrl && _this.$rest.get(`${props.getAnnexListByCatalogIdUrl}/${state.cardKey}`).then(res => {
    for (const i in res) {
      if (typeof (res[i].relateFileId) != 'undefined') {
        arr.push(res[i].relateFileId)
      }
    }
    _this.$rest.download('/common/cmonFileList/batchDownloadByFileIds', 'post', {
      fileIds: arr
    })
  })
}
const _createNewNode = () => {
  let url
  _this.$openModal(<NodeTable/>, {
    // title: getTitle(type, child),
    defaultButton: true,
    width: '30%',
    onOk: (modal, com, btn) => {
      props.addCatalogUrl && _this.$rest.post(props.addCatalogUrl, {
        [props.catalogId]: '0001',
        [props.newCatalogName]: 'test',
        pageType: props.fileTreeId
      }).then(() => {
        _getData()
        value && modal.close()
      })
    }
  })
}

const _renderFileTree = () => {
  return (
            <Row class={`${_prefix}-fileTree`}>
                <Col span={props.treeSpan}>
                    <div class={`${_prefix}-fileTree-box`}>
                        <div class={`${_prefix}-fileTree-search`}>
                            <Input.Search onSearch={_handleSearchTree} placeholder="搜索" allowClear />
                        </div>
                       {state.dataSource.length === 0 && <button onClick={_createNewNode}>+</button>}
                        <Tree
                            draggable
                            treeData={state.dataSource}
                            selectedKeys={state.selectedKeys}
                            onDrop={_onDrop}
                            onRightClick={_showRightMenu}
                            onSelect={_handleTreeSelect}
                            showLine={props.type === 'folder'}
                        />
                        <div style={{ position: 'absolute', zIndex: 100, display: state.menuVisible ? '' : 'none' }}
                            ref={instance => _this.menu = instance} class={`${_prefix}-treeDetail-menu`}
                        >
                            <Card title={state.cardTitle} size="small">
                                <div style={{ display: props.type !== 'folder' || state.fileOption ? '' : 'none' }}>
                                    <p onClick={(e) => _addTable(e, 'add')}><Icon type="block" /><span>新增同级列表</span></p>
                                    <p onClick={(e) => _addTable(e, 'add', 'child')}><Icon type="apartment" /><span>新增子列表</span></p>
                                    <p onClick={(e) => _addTable(e, 'edit')}><Icon type="Icon-Btn-Edit" /><span>编辑</span></p>
                                </div>

                                <div style={{ display: props.type === 'folder' && state.fileOption ? 'flex' : 'none', flexDirection: 'column' }}>
                                    <Upload name="上传" action={`${props.uploadUrl}/${state.cardKey}/${props.fileTreeId}`}
                                        onChange={(info) => _handleFileChange(info, state.cardKey)} beforeUpload={_beforeUpload}
                                    />
                                    <p onClick={_batchDownload}><Icon type="Icon-Btn-Download-4" /><span>打包下载</span></p>
                                </div>
                                <div style={{ display: props.type === 'folder' && !state.fileOption ? 'flex' : 'none', flexDirection: 'column' }}>
                                    <Upload name="重新上传" action={`${props.uploadUrl}/${state.cardKey}/${props.fileTreeId}`}
                                        onChange={(info) => _handleFileChange(info, state.cardKey, 'isChild')} beforeUpload={_beforeUpload}
                                    />
                                    <Download name="下载" disabled={!state.relatedFileId}
                                        action={`/common/FileOperateController/downloadFileByFileId/${state.relatedFileId}`}
                                    />
                                    <p onClick={(e) => _addTable(e, 'rename')}><Icon type="Icon-Btn-Edit" /><span>重命名</span></p>
                                </div>
                                <p onClick={() => _deleteTable()}><Icon type="Icon-Btn-Delete1" /><span>删除</span></p>
                            </Card>
                        </div>
                    </div>
                </Col>
                <Col span={props.detailSpan}>
                    <div ref={instance => _this.rightBox = instance}>
                        {_getTable(props.type, state.selectedKeys)}
                    </div>
                </Col>
            </Row>
  )
}
</script>
<style lang="less">
    @import url('./style/index.less');
</style>
