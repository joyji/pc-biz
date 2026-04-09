<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import newDiagram from './diagram.bpmn'
import BpmnModeler from 'bpmn-js/lib/Modeler'
// import propertiesPanelModule from 'bpmn-js-properties-panel'
import customModule from './custom/palette'
import customPadModule from './custom/contentPad'
// // 模拟流转流程
import tokenSimulation from 'bpmn-js-token-simulation'
// import {
//   BpmnPropertiesPanelModule,
//   BpmnPropertiesProviderModule,
//   CamundaPlatformPropertiesProviderModule
// } from 'bpmn-js-properties-panel'
import camundaModdleDescriptor from './descriptor/camundaDescriptor.json'
import activitiModdleDescriptor from './descriptor/activitiDescriptor.json'
import flowableModdleDescriptor from './descriptor/flowableDescriptor.json'
import camundaModdleExtension from './extension-moddle/camunda/extension.js'
import activitiModdleExtension from './extension-moddle/activiti/activitiExtension.js'
import flowableModdleExtension from './extension-moddle/flowable/flowableExtension.js'
import customTranslate from './custom/customTranslate'

import {Button, message, Upload} from 'ant-design-vue'
import {
  AlignCenterOutlined,
  AlignLeftOutlined,
  AlignRightOutlined,
  FolderOpenOutlined,
  FullscreenOutlined,
  UndoOutlined,
  YoutubeOutlined,
  ZoomInOutlined,
  ZoomOutOutlined
} from '@ant-design/icons-vue'
import CustomPanel from './panel'
import {setBpmnPrefix} from './utils'


let _this  = getCurrentInstance().proxy

const props = defineProps({
  langData: Object,
  param: Object,
  refresh: Function
})

const state = reactive({
  loading: true,
  changed: false,
  zoomValue: 1,
  simulationStatus: false,
  modeler: null,
  modelKey: props.param.modelKey || null,
  autocheckStatus: false
})

_this.xmlUrl = ''
_this.customTranslateModule = {
  translate: ['value', customTranslate]
}
_this.simulation = true
const __prefix = 'flowable'
_this.errorElements = []

onBeforeMount(() => {
  setBpmnPrefix(__prefix)
})

onMounted(() => {
  const extensionModule = _getExtension('Extension')
  const extensionDescriptor = _getExtension('Descriptor')
  _this.modeler = new BpmnModeler({
    container: _this.canvas,
    // 添加控制板
    propertiesPanel: {
      parent: _this.panel
    },
    additionalModules: [
      // 右边的属性栏
      // propertiesProviderModule,
      // propertiesPanelModule,
      customModule,
      customPadModule,
      extensionModule,
      tokenSimulation,
      // 汉化模块
      _this.customTranslateModule
    ],
    moddleExtensions: {
      [__prefix]: extensionDescriptor
    }
  })
  createNewDiagram()
  _this.target = document.getElementById(parseUrl())
  _this.target.classList.add('bpmn-diagram-container')
  state.modeler = _this.modeler
})

const _getExtension = (type) => {
  if (type === 'Extension') {
    switch (__prefix) {
      case 'camunda':
        return camundaModdleExtension
      case 'activiti':
        return activitiModdleExtension
      default:
        return flowableModdleExtension
    }
  } else if (type === 'Descriptor') {
    switch (__prefix) {
      case 'camunda':
        return camundaModdleDescriptor
      case 'activiti':
        return activitiModdleDescriptor
      default:
        return flowableModdleDescriptor
    }
  }
}

const parseUrl = () => {
  const hash = window.location.hash
  let paramStr = ''
  let param = {}
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]))
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {
    const {langData} = props
    console.log(langData.base.appframe.common.browserParmException, e)
  }
  _this.page_id = param.__id
  return param.__id
}

const getXmlUrl = () => {
  const {modelId} = props.param
  if (modelId) {
    return `/workflow/model/${modelId}/newjson`
  }
}

const createNewDiagram = async (file) => {
  try {
    _this.xmlUrl = getXmlUrl()
    let diagram
    if (!_this.xmlUrl) {
      diagram = newDiagram
    } else if (file) {
      diagram = file
    } else {
      await _this.$rest.getBpmn(_this.xmlUrl).then(res => {
        diagram = res
      }).catch(err => {
        diagram = newDiagram
      })
    }
    const canvas = _this.modeler.get('canvas')
    canvas.zoom('fit-viewport')
    await _this.modeler.importXML(diagram)
    // this.addBpmnListener();
    addModelerListener()
    addEventBusListener()
    addCanvsViewBoxListener()
  } catch (error) {
    console.error(error)
  }
}

// 监听 modeler
const addModelerListener = () => {
  // 用forEach给modeler上添加要绑定的事件
  const events = ['shape.added', 'shape.move.end', 'shape.removed', 'connect.end', 'connect.move']
  events.forEach((event) => {
    _this.modeler.on(event, e => {
      console.log(event, e)
      const elementRegistry = _this.modeler.get('elementRegistry')
      const shape = e.element ? elementRegistry.get(e.element.id) : e.shape
      console.log(shape)
      if (event === 'shape.added') {
        console.log('新增了shape')
      } else if (event === 'shape.move.end') {
        console.log('移动了shape')
      } else if (event === 'shape.removed') {
        console.log('删除了shape')
      }
    })
  })
}

const addEventBusListener = () => {
  const {prefix = 'ro'} = props
  const eventBus = _this.modeler.get('eventBus') // 需要使用eventBus
  const eventTypes = ['element.click', 'element.changed'] // 需要监听的事件集合
  eventTypes.forEach((eventType) => {
    eventBus.on(eventType, e => {
      if (!e || e.element.type === 'bpmn:Process') return // 阻止根元素触发事件
      if (eventType === 'element.changed') {
        elementChanged(eventType, e)
      } else if (eventType === 'element.click') {
        if (_this.errorElements.find(el => el.activityId === e.element.id)) {
          const errorinfo = _this.errorElements.find(el => el.activityId === e.element.id)
          _this.$Modal.info({
            title: '校验信息',
            content: (
                <div>
                  {errorinfo.message[1] && <div class={`${prefix}-diagram-error-info`}>
                    <div style={{color: '#e63f24', padding: '0 10px'}}>阻断:</div>
                    <div>{errorinfo.message[1].map((item, index) => <p key={item + index}>{item}</p>)}</div>
                  </div>}
                  {errorinfo.message[2] && <div class={`${prefix}-diagram-error-info`}>
                    <div style={{color: '#ff8712', padding: '0 10px'}}>警告:</div>
                    <div>{errorinfo.message[2].map((item, index) => <p key={item + index}>{item}</p>)}</div>
                  </div>}
                  {errorinfo.message[3] && <div class={`${prefix}-diagram-error-info`}>
                    <div style={{color: '#3078d7', padding: '0 10px'}}>提示:</div>
                    <div>{errorinfo.message[3].map((item, index) => <p key={item + index}>{item}</p>)}</div>
                  </div>}
                </div>
            ),
            okText: '确认',
            onOk() {
            }
          })
        }
        console.log('点击了element')
      }
    })
  })
}

const addCanvsViewBoxListener = () => {
  // 监听视图缩放变化
  _this.modeler.on('canvas.viewbox.changed', ({viewbox}) => {
    const {scale} = viewbox
    const defaultZoom = Math.floor(scale.toFixed(2) * 100) / 100
    state.zoomValue = defaultZoom
  })
}

const elementChanged = (eventType, e) => {
  const shape = getShape(e.element.id)
  if (!shape) {
    // 若是shape为null则表示删除, 无论是shape还是connect删除都调用此处
    console.log('无效的shape')
    // 由于上面已经用 shape.removed 检测了shape的删除, 因此这里只判断是否是线
    if (isSequenceFlow(shape?.type)) {
      console.log('删除了线')
    }
  }
  if (!isInvalid(shape?.type)) {
    if (isSequenceFlow(shape?.type)) {
      console.log('改变了线')
    }
  }
}

const getShape = (id) => {
  const elementRegistry = _this.modeler.get('elementRegistry')
  return elementRegistry.get(id)
}

const isInvalid = (param) => { // 判断是否是无效的值
  return param === null || param === undefined || param === ''
}

const isSequenceFlow = (type) => { // 判断是否是线
  return type === 'bpmn:SequenceFlow'
}

const addBpmnListener = () => {
  const downloadLink = _this.saveBpmnRef
  const dowonloadSvg = _this.saveSvgRef
  // 给图绑定事件，当图有发生改变就会触发这个事件
  _this.modeler.on('commandStack.changed', async () => {
    if (!state.changed) {
      state.changed = true
    }
    try {
      const {svg} = await _this.modeler.saveSVG()
      setEncoded(dowonloadSvg, 'diagram.svg', svg)
    } catch (error) {
      console.log('Error happened saving SVG: ', error)
      setEncoded(dowonloadSvg, 'diagram.svg', null)
    }
    try {
      const {xml} = await _this.modeler.saveXML({format: true})
      setEncoded(downloadLink, 'diagram.bpmn', xml)
    } catch (error) {
      console.log('Error happened saving XML: ', error)
      setEncoded(downloadLink, 'diagram.bpmn', null)
    }
  })
}

// 当图发生改变的时候会调用这个函数，这个data就是图的xml
const setEncoded = (link, name, data) => {
  // 把xml转换为URI，下载要用到的
  const encodedData = encodeURIComponent(data)
  // 下载图的具体操作,改变a的属性，className令a标签可点击，href令能下载，download是下载的文件的名字
  // console.log(link, name, data)
  const xmlFile = new File([data], 'test.bpmn')
  // console.log(xmlFile)
  if (data) {
    link.className = 'active'
    link.href = 'data:application/bpmn20-xml;charset=UTF-8,' + encodedData
    link.download = name
  } else {
    link.className = ''
  }
}

const _uploadDiagram = (file) => {
  const reader = new FileReader()
  // 读取File对象中的文本信息，编码格式为UTF-8
  reader.readAsText(file, 'utf-8')
  reader.onload = () => {
    // 读取完毕后将文本信息导入到Bpmn建模器
    createNewDiagram(reader.result)
  }
  return false
}

const _handleVisible = (visible) => {
  if (visible) {
    addBpmnListener()
  }
}

const _processSimulation = () => {
  const {simulationStatus} = state
  _this.simulation && _this.modeler.get('toggleMode').toggleMode()
  state.simulationStatus = !simulationStatus
}

const _processUndo = () => {
  _this.modeler.get('commandStack').undo()
}

const _handleAlign = (align) => {
  const AlignElements = _this.modeler.get('alignElements')
  const Selection = _this.modeler.get('selection')
  const SelectedElements = Selection.get()
  if (!SelectedElements || SelectedElements.length <= 1) {
    message.warn('请按住 Shift 键选择多个元素对齐')
    return
  }
  _this.$Modal.confirm({
    title: '警告',
    content: '自动对齐可能造成图形变形，是否继续？',
    onOk: () => {
      AlignElements.trigger(SelectedElements, align)
    },
    onCancel: () => {
    }
  })
}

const _handleZoom = (flag, zoomStep = 0.1) => {
  const {zoomValue} = state
  let newZoom
  if (flag) {
    newZoom = Math.floor(zoomValue * 100 + zoomStep * 100) / 100
    if (newZoom > 4) {
      throw new Error('[Process Designer Warn ]: The zoom ratio cannot be greater than 4')
    }
  } else {
    newZoom = Math.floor(zoomValue * 100 - zoomStep * 100) / 100
    if (newZoom < 0.2) {
      throw new Error('[Process Designer Warn ]: The zoom ratio cannot be less than 0.2')
    }
  }
  _this.modeler.get('canvas').zoom(newZoom)
  state.zoomValue = newZoom
}

const _resetZoom = () => {
  _this.modeler.get('canvas').zoom('fit-viewport', 'auto')
  state.zoomValue = 1
}

const _saveBtn = async () => {
  const {modelId} = props.param
  try {
    const {xml} = await _this.modeler.saveXML({format: true})
    const params = {
      xml
    }
    console.log(xml)
    _this.$rest.put(`/workflow/model/${modelId}/saveNewModel`, {}, {
      data: _this.$utils.param(params, true),
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
        'X-Requested-With': 'XMLHttpRequest'
      }
    })
        .then(_ => {
          message.success('保存成功')
        })
        .catch(err => message.error(JSON.stringify(err)))
  } catch (error) {
    console.log('Error happened saving XML: ', error)
  }
}

const _combineCheckInfo = (data) => {
  const checkInfo = []
  data.forEach(item => {
    if (checkInfo.find(i => i.activityId === item.activityId)) {
      const index = checkInfo.findIndex(i => i.activityId === item.activityId)
      checkInfo[index].warningLevel = checkInfo[index].warningLevel < item.warningLevel ? checkInfo[index].warningLevel : item.warningLevel
      checkInfo[index].message = {
        ...checkInfo[index].message,
        [item.warningLevel]: [
          ...checkInfo[index].message?.[item.warningLevel] || [],
          item.message
        ]
      }
    } else {
      item.message = {
        [item.warningLevel]: [].concat(item.message)
      }
      checkInfo.push(item)
    }
  })
  return checkInfo
}

const _autocheck = () => {
  const {prefix = 'ro'} = props
  const {modelKey, autocheckStatus} = state
  const elementRegistry = _this.modeler.get('elementRegistry')
  const modeling = _this.modeler.get('modeling')
  const params = {
    modelKey
  }
  const colors = {
    1: '#e63f24',
    2: '#ff8712',
    3: '#3078d7'
  }
  if (!autocheckStatus) {
    _this.$rest.post('/workflow/process/autoCheck', params).then((data) => {
      const checkInfo = _combineCheckInfo(data)
      _this.errorElements = checkInfo
      console.log(checkInfo)
      elementRegistry.forEach(el => {
        if (checkInfo.find(info => info.activityId === el.id)) {
          const info = checkInfo.find(info => info.activityId === el.id)
          info && modeling.setColor(el, {
            fill: null,
            stroke: colors[info.warningLevel]
          })
        } else {
          modeling.setColor(el, null)
        }
      })
      const noActivityId = checkInfo.filter(info => !info.activityId)
      console.log(noActivityId)
      noActivityId[0] && _this.$Modal.info({
        title: '校验信息',
        content: (
            <div>
              {noActivityId[0].message[1] && <div class={`${prefix}-diagram-error-info`}>
                <div style={{color: '#e63f24', padding: '0 10px'}}>阻断:</div>
                <div>{noActivityId[0].message[1].map((item, index) => <p key={item + index}>{item}</p>)}</div>
              </div>}
              {noActivityId[0].message[2] && <div class={`${prefix}-diagram-error-info`}>
                <div style={{color: '#ff8712', padding: '0 10px'}}>警告:</div>
                <div>{noActivityId[0].message[2].map((item, index) => <p key={item + index}>{item}</p>)}</div>
              </div>}
              {noActivityId[0].message[3] && <div class={`${prefix}-diagram-error-info`}>
                <div style={{color: '#3078d7', padding: '0 10px'}}>提示:</div>
                <div>{noActivityId[0].message[3].map((item, index) => <p key={item + index}>{item}</p>)}</div>
              </div>}
            </div>
        ),
        okText: '确认',
        onOk() {
        }
      })
    }).catch(error => {
      _this.$Notify.error(error.message)
    })
  } else {
    _this.errorElements = []
    elementRegistry.forEach(el => {
      modeling.setColor(el, null)
    })
  }
  state.autocheckStatus = !autocheckStatus
}

const _deploy = () => {
  const {modelId} = props.param
  _this.$rest.post(`/workflow/design/model/${modelId}/deploy`).then(_ => {
    message.success('部署成功')
  }).catch(err => message.error(JSON.stringify(err)))
}

const render = () => {
  const {prefix = 'ro', param} = props
  const {changed, zoomValue, simulationStatus, modeler, autocheckStatus} = state
  let zoom = zoomValue * 100 + '%'
  if (zoom.includes('.')) {
    const index = zoom.indexOf('.')
    zoom = zoom.substring(0, index) + '%'
  }
  return (
      <>
        <div class={`${prefix}-diagram-toolbar`}>
          <Button>
            <Upload showUploadList={false} beforeUpload={_uploadDiagram}>
              <a><FolderOpenOutlined/>打开本地文件</a>
            </Upload>
          </Button>
          {/* <Button>
                        <Dropdown
                            placement='bottom'
                            onVisibleChange={_handleVisible}
                            overlay={
                                <Menu>
                                    <Menu.Item key="bpmn" disabled={!changed}>
                                        <a ref={inst => _this.saveBpmnRef = inst} id='bpmnLink'>下载为BPMN文件</a>
                                    </Menu.Item>
                                    <Menu.Item key="svg" disabled={!changed}>
                                        <a ref={inst => _this.saveSvgRef = inst} id='svgLink'>下载为SVG文件</a>
                                    </Menu.Item>
                                </Menu>}
                            getPopupContainer={target => target.parentNode}
                        >
                            <span><DownloadOutlined />下载文件</span>
                        </Dropdown>
                    </Button> */}
          <Button onClick={_processSimulation}>
            <a title={simulationStatus ? '关闭模拟' : '开启模拟'}><YoutubeOutlined/>&nbsp;模拟</a>
          </Button>
          <span style={{margin: '0 10px'}}>
          <Button onClick={e => _handleAlign('left')}>
            <a title="左对齐">
              <AlignLeftOutlined/>
            </a>
          </Button>
          <Button onClick={e => _handleAlign('center')}>
            <a title="居中对齐">
              <AlignCenterOutlined/>
            </a>
          </Button>
          <Button onClick={e => _handleAlign('right')}>
            <a title="右对齐">
              <AlignRightOutlined/>
            </a>
          </Button>
        </span>
          <span style={{marginRight: '10px'}}>
          <Button onClick={_processUndo}>
            <a title="撤销">
              <UndoOutlined/>
            </a>
          </Button>
          <Button onClick={e => _handleZoom(false)}>
            <a title="缩小">
              <ZoomOutOutlined/>
            </a>
          </Button>
          <Button>
            {zoom}
          </Button>
          <Button onClick={e => _handleZoom(true)}>
            <a title="放大">
              <ZoomInOutlined/>
            </a>
          </Button>
          <Button onClick={_resetZoom}>
            <a title="自适应">
              <FullscreenOutlined/>
            </a>
          </Button>
        </span>
          <Button type='primary' onClick={_saveBtn}>
            <Icon type="Icon-Btn-Save-3"/>保存模型
          </Button>&nbsp;&nbsp;&nbsp;
          <Button type='primary' onClick={_deploy}>
            <Icon type="right-circle"/>部署
          </Button>&nbsp;&nbsp;&nbsp;
          <Button type='primary' onClick={_autocheck}>
            <Icon type="step-forward"/>{autocheckStatus ? '关闭校验' : '流程校验'}
          </Button>
        </div>
        <div class={`${prefix}-diagram-container`}>
          {/* <div id="my-process-palette">
                        <MyProcessPalette />
                    </div> */}
          <div id="canvas" ref={inst => _this.canvas = inst}></div>
          <div id="js-properties-panel" ref={inst => _this.panel = inst}>
            <CustomPanel modeler={modeler} param={param}/>
          </div>
        </div>
      </>
  )
}

</script>
<style lang="less">
@import url("./style/index.less");
</style>
