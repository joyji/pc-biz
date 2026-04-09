<!--
 * @Author: rhuang
 * @Date: 2022-04-24 15:15:24
 * @LastEditTime: 2023-12-08 10:29:14
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:
-->
<!-- <template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import G6 from '@antv/g6'
import Hierarchy from '@antv/hierarchy'
import {nodeConfig} from './nodeConfig'
import {COLLAPSE_ICON, EXPAND_ICON, fittingString, nodeWidthValue, useKey} from './util'


let _this  = getCurrentInstance().proxy
const TREE_NODE = 'tree-node'

const props = defineProps({
  dataSource: Array,
  canvasProps: Object,
  mindReady: Function
})
const state = reactive({
  data: props.dataSource,
  canvasProps: props.canvasProps || {},
  changeData: {
    customerValue: '',
    nodeDimension: '',
    nodeSum: '',
    isCycle: '',
    key: '',
    level: ''
  }
})
_this.nodeId = Math.uuid()
/* langData.base.appframe.components.null */
const _nodeBasicMethod = () => {
  return {
    createNodeBox: (group, config, width, height, level) => {
      /* langData.base.appframe.components.null,每一个节点的容器 */
      const container = group.addShape('rect', {
        attrs: {
          x: -2,
          y: 0,
          width,
          height
          // fill: '#FFF',
          // stroke: '#000',
        }
      })
      /* langData.base.appframe.components.null，显示内容的区域块 */
      let attrs = {
        x: 3,
        y: 0,
        width: width - 19,
        height,
        fill: config.bgColor,
        stroke: config.borderColor,
        radius: 4,
        cursor: 'pointer'
      }
      if (level === 1) {
        attrs = {
          x: 3,
          y: 18, // 用于调整矩形的位置
          width: width - 19,
          height: config.childnodeHeight + config.childFontY,
          fill: config.bgColor,
          stroke: config.borderColor,
          radius: 4,
          cursor: 'pointer'
        }
      }
      group.addShape('rect', {
        attrs,
        className: 'content-area-rect'
      })
      return container
    },
    /* langData.base.appframe.components.null marker */
    createNodeMarker: (group, collapsed, x, y) => {
      group.addShape('circle', { // 折叠/展开时鼠标悬浮时的隐藏圆
        attrs: {
          x: x + 6 / 2,
          y,
          r: 7,
          fill: 'rgba(47, 84, 235, 0.05)',
          opacity: 0,
          zIndex: -2
        },
        className: 'collapse-icon-bg'
      })
      group.addShape('marker', { // 折叠/展开图标设置
        attrs: {
          x: x - 1,
          y,
          r: 4,
          symbol: collapsed ? EXPAND_ICON : COLLAPSE_ICON,
          stroke: 'rgba(58,127,232,0.75)',
          fill: 'rgba(0,0,0,0)',
          lineWidth: 1,
          cursor: 'pointer'
        },
        className: 'collapse-icon'
      })
    },
    afterDraw: (cfg, group) => {
      /* langData.base.appframe.components.null marker 的背景色显示隐藏 */
      const icon = group.findByClassName('collapse-icon')
      if (icon) {
        const bg = group.findByClassName('collapse-icon-bg')
        icon.on('mouseenter', () => {
          bg.attr('opacity', 1)
          _this.graph.get('canvas').draw()
        })
        icon.on('mouseleave', () => {
          bg.attr('opacity', 0)
          _this.graph.get('canvas').draw()
        })
      }
    },
    setState: (name, value, item) => {
      const group = item.getContainer()
      const childrens = group.get('children')
      _this.graph.setAutoPaint(false)
      if (name === 'selected') {
        if (value) {
          childrens.forEach((shape) => {
            const cfg = shape.cfg
            const defaultConfig = nodeConfig(cfg)
            if (shape.get('className') === 'content-area-rect') {
              shape.attr('stroke', defaultConfig.selectedColor)
            }
            if ((shape.get('className') === 'content-left-circle') || (shape.get('className') === 'content-left-line')) {
              shape.attr('stroke', defaultConfig.selectedColor)
              shape.attr('fill', defaultConfig.selectedColor)
            }
          })
        } else {
          childrens.forEach((shape) => {
            const cfg = shape.cfg
            const defaultConfig = nodeConfig(cfg)
            if (shape.get('className') === 'content-area-rect') {
              shape.attr('stroke', defaultConfig.borderColor)
            }
            if ((shape.get('className') === 'content-left-circle') || (shape.get('className') === 'content-left-line')) {
              shape.attr('stroke', defaultConfig.borderColor)
              shape.attr('fill', defaultConfig.borderColor)
            }
          })
        }
      }
      _this.graph.setAutoPaint(true)
    }
  }
}
_this.nodeBasicMethod = _nodeBasicMethod()
_this.graph = null
const formatData = (data, allData) => {
  const recursiveTraverse = (node, level = 0, data) => {
    const nodeSum = node.nodeSum && node.nodeSum + ''
    const isCycle = node.isCycle && node.isCycle

    const targetNode = {
      id: node.key + '',
      level,
      edgeError: false,
      origin: node
    }
    Object.keys(node)
        .forEach(val => {
          if (val === 'nodeSum') {
            targetNode.nodeSum = nodeSum || '-'
          } else if (val === 'isCycle') {
            targetNode.isCycle = isCycle
          } else if (val === 'id') {
            targetNode.id = node.key + ''
          } else {
            targetNode[val] = node[val]
          }
        })
    if (targetNode.key === data.key) {
      targetNode.nodeSum = data.nodeSum
      targetNode.isCycle = data.isCycle
      targetNode.customerValue = data.customerValue
    }
    if (node.children) {
      targetNode.children = []
      node.children.forEach((item) => {
        if (item.key === data.key) {
          item.nodeSum = data.nodeSum
          item.isCycle = data.isCycle
          item.customerValue = data.customerValue
        }
        targetNode.children.push(recursiveTraverse(item, level + 1, data))
      })
    }
    return targetNode
  }
  if (allData) {
    return recursiveTraverse(allData, 0, data)
  } else {
    return recursiveTraverse(data, data.level, {})
  }
}
onMounted(() => {
  _this.graph = initGraph()
  registerEvent()
  // _registerBehavior();
  _registerNode()
  _registerEdge()
  const data = formatData(state.data)
  _this.graph.data(data)
  _this.graph.render()

  fitView1()
  // _this.graph.zoom(0.7);
  _this.mind = {
    getNodes: _getNodes,
    getEdges: _getEdges,
    save: _save,
    getSelected: _getSelected,
    removeChild: _removeChild,
    updateChild: _updateChild,
    addChild: _addChild,
    getParentNode: _getParentNode,
    checkRemoveStatus: _checkRemoveStatus
  }
  props.mindReady && props.mindReady(_this.mind)
})

const _registerNode = () => {
  /* langData.base.appframe.components.null */
  G6.registerNode(TREE_NODE, {
    drawShape: (cfg, group) => {
      const config = nodeConfig(cfg)
      let nodeWidth = 0
      const _cfg$data2 = cfg;
      const data = _cfg$data2 === undefined ? {} : _cfg$data2
      /* langData.base.appframe.components.null-包括name,creditLine,isLoop */
      let levelConfig = {...config}
      /* name */
      const containerLines = 3
      // Object.keys(data.origin)
      //   .forEach(key => {
      //     useKey.map(val => {
      //       if (val === key) {
      //         containerLines++;
      //       } else {
      //         return;
      //       }
      //     });
      //   });
      if (data.level === 0) {
        nodeWidth = nodeWidthValue.level0
        levelConfig = {
          ...levelConfig,
          fontColor: '#2C598F',
          bgColor: '#DCE6F2',
          fontSize: 14,
          containerLines,
          containerHeight: containerLines * config.rootnodeHeight + 20
        }
      } else if (data.level === 1) {
        nodeWidth = nodeWidthValue.level1
        // 'nodeSum' in data ? containerLines-- : null;
        // 'isCycle' in data ? containerLines-- : null;
        levelConfig = {
          ...levelConfig,
          fontColor: config.rootFontColor,
          bgColor: '#DCE6F2',
          fontSize: 12,
          containerLines,
          containerHeight: containerLines * config.childnodeHeight + config.childFontY
        }
      } else {
        nodeWidth = nodeWidthValue.levelelse
        levelConfig = {
          ...levelConfig,
          bgColor: '#F0F0F0',
          fontSize: 12,
          containerLines,
          containerHeight: containerLines * config.childnodeHeight + config.childFontY
        }
      }
      /* langData.base.appframe.components.null */
      data.nodeWidth = nodeWidth
      const container = _this.nodeBasicMethod.createNodeBox(group, levelConfig, nodeWidth, levelConfig.containerHeight, data.level)
      let customerValueText = data.customerValue
      let nodeSumText = data.nodeSum
      let keyIndex = ''
      if (data.level === 1) {
        Object.keys(data.origin)
            .forEach(key => {
              useKey.map(val => {
                if (val === key) {
                  keyIndex++
                  key === 'nodeSum' ? keyIndex-- : null
                  key === 'isCycle' ? keyIndex-- : null
                  if (key === 'customerValue') {
                    customerValueText = group.addShape('text', {
                      attrs: {
                        text: data.customerValue,
                        x: data.customerValue === langData.base.appframe.components.product ? 34 : 21,
                        y: keyIndex * config.childFontY + 18,
                        fontSize: levelConfig.fontSize,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'middle',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        tooltip: cfg.customerValue
                      }
                    })
                  } else if (key === 'nodeSum') {
                    nodeSumText = group.addShape('text', {
                      attrs: {
                        text: '',
                        x: 0,
                        y: 0
                      }
                    })
                  }
                }
              })
            })
      }
      if (data.level === 0) {
        Object.keys(data.origin)
            .forEach(key => {
              useKey.map(val => {
                if (val === key) {
                  keyIndex++
                  if (key === 'customerValue') {
                    customerValueText = group.addShape('text', {
                      attrs: {
                        text: data.customerValue,
                        x: 14,
                        y: keyIndex * config.rootFontY,
                        fontSize: levelConfig.fontSize,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'left',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        tooltip: cfg.customerValue
                      }
                    })
                  } else if (key === 'nodeSum') {
                    /* creditLinelangData.base.appframe.components.null */

                    nodeSumText = group.addShape('text', {
                      attrs: {
                        text: `${langData.base.appframe.components.lineOfCredit}：${data.nodeSum}${langData.base.appframe.components.yuan}`,
                        x: 14,
                        y: keyIndex * config.rootFontY + 2,
                        fontSize: 12,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'left',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        className: 'creditLine',
                        tooltip: cfg.nodeSum
                      }
                    })
                  } else if (key === 'isCycle') {
                    group.addShape('text', {
                      attrs: {
                        text: `${langData.base.appframe.components.whetherCycle}：${data.isCycle}`,
                        x: 14,
                        y: keyIndex * config.rootFontY - 2,
                        fontSize: 12,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'left',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        tooltip: cfg.isCycle
                      }
                    })
                  }
                }
              })
            })
      }
      if (data.level !== 1 && data.level !== 0) {
        Object.keys(data.origin)
            .forEach(key => {
              useKey.map(val => {
                if (val === key) {
                  keyIndex++
                  if (key === 'customerValue') {
                    customerValueText = group.addShape('text', {
                      attrs: {
                        text: data.customerValue,
                        x: 10,
                        y: keyIndex * config.childFontY,
                        fontSize: levelConfig.fontSize,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'left',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        tooltip: cfg.customerValue
                      }
                    })
                  } else if (key === 'nodeSum') {
                    /* creditLinelangData.base.appframe.components.null */
                    nodeSumText = group.addShape('text', {
                      attrs: {
                        text: `${langData.base.appframe.components.lineOfCredit}：${data.nodeSum}${langData.base.appframe.components.yuan}`,
                        x: 10,
                        y: keyIndex * config.childFontY + 4,
                        fontSize: levelConfig.fontSize,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'left',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        className: 'creditLine',
                        tooltip: cfg.nodeSum
                      }
                    })
                  } else if (key === 'isCycle') {
                    group.addShape('text', {
                      attrs: {
                        text: `${langData.base.appframe.components.whetherCycle}：${data.isCycle}`,
                        x: 10,
                        y: keyIndex * config.childFontY,
                        fontSize: levelConfig.fontSize,
                        fontWeight: levelConfig.fontWeight,
                        textAlign: 'left',
                        textBaseline: 'middle',
                        fill: levelConfig.fontColor,
                        cursor: 'pointer',
                        tooltip: cfg.isCycle
                      }
                    })
                  }
                }
              })
            })
      }
      /* langData.base.appframe.components.null nameText 超长 */
      data.customerValue && fittingString(customerValueText, data.customerValue, 75)
      data.nodeSum && fittingString(nodeSumText, nodeSumText.attrs.text, 90)
      const hasChildren = cfg.children && cfg.children.length > 0
      if (hasChildren) {
        _this.nodeBasicMethod.createNodeMarker(group, cfg.collapsed, nodeWidth - 10, levelConfig.containerHeight / 2)
      }
      return container
    },
    afterDraw: _this.nodeBasicMethod.afterDraw,
    setState: _this.nodeBasicMethod.setState
  }, 'single-shape')
}

const _registerEdge = () => {
  G6.registerEdge('tree-edge', {
    draw: function (cfg, group) {
      const targetNode = cfg.targetNode.getModel()
      const edgeError = !!targetNode.edgeError
      const startPoint = cfg.startPoint
      const endPoint = cfg.endPoint
      // const controlPoints = getControlPoints(cfg);
      // let points = [startPoint]; // 添加起始点
      // // 添加控制点
      // if (controlPoints) {
      //     points = points.concat(controlPoints);
      // }
      // // 添加结束点
      // points.push(endPoint);
      // const path = getPath(points);

      group.addShape('path', {
        attrs: {
          path: [
            ['M', startPoint.x, startPoint.y],
            ['L', endPoint.x / 3 + 2 / 3 * startPoint.x, startPoint.y],
            ['L', endPoint.x / 3 + 2 / 3 * startPoint.x, endPoint.y],
            ['L', endPoint.x, endPoint.y]
          ],
          lineWidth: 12,
          stroke: edgeError ? 'rgba(245,34,45,0.05)' : 'rgba(47,84,235,0.05)',
          opacity: 0,
          zIndex: 0
        },
        className: 'line-bg'
      })
      const keyShape = group.addShape('path', {
        attrs: {
          path: [
            ['M', startPoint.x, startPoint.y],
            ['L', endPoint.x / 3 + 2 / 3 * startPoint.x, startPoint.y],
            ['L', endPoint.x / 3 + 2 / 3 * startPoint.x, endPoint.y],
            ['L', endPoint.x, endPoint.y]
          ],
          lineWidth: 1,
          stroke: edgeError ? '#FF7875' : 'rgb(80,125,192)',
          zIndex: 1,
          lineAppendWidth: 10
        },
        edgeError: !!edgeError
      })
      return keyShape
    },

    /* langData.base.appframe.components.null 线 的背景色显示隐藏 */
    afterDraw: (cfg, group) => {
      const lineBG = group.get('children')[0] // 顺序根据 draw 时确定
      const line = group.get('children')[1]
      line.on('mouseenter', () => {
        lineBG.attr('opacity', '1')
        if (!line.get('edgeError')) {
          line.attr('stroke', '#2F54EB')
        }
        _this.graph.get('canvas')
            .draw()
      })
      line.on('mouseleave', () => {
        lineBG.attr('opacity', '0')
        if (!line.get('edgeError')) {
          line.attr('stroke', 'rgb(80,125,192)')
        }
        _this.graph.get('canvas')
            .draw()
      })
    },
    setState: (name, value, item) => {
      const group = item.getContainer()
      const childrens = group.get('children')
      // _this.graph.setAutoPaint(true);
      if (name === 'emptiness') {
        if (value) {
          childrens.forEach((shape) => {
            if (shape.get('className') === 'line-bg') {
              return
            }
            shape.attr('opacity', 0.4)
          })
        } else {
          childrens.forEach((shape) => {
            if (shape.get('className') === 'line-bg') {
              return
            }
            shape.attr('opacity', 1)
          })
        }
      }
      // _this.graph.setAutoPaint(true);
    },
    update: null
  }, 'cubic-horizontal')
}

// _registerBehavior = () => {
// };

const registerEvent = () => {
  // 点击时选中，再点击时取消
  _this.graph.on('node:click', ev => {
    const node = ev.item
    if (!ev.target.attrs.symbol) {
      // _this.graph.paint();
      // 遍历移除掉所有的状态
      const nodes = _this.graph.getNodes()
      nodes.forEach(nodeItem => {
        _this.graph.clearItemStates(nodeItem, 'selected')
      })
      node.get('model').collapsed = !node.get('model').collapsed
      _this.graph.setItemState(node, 'selected', !node.hasState('selected')) // 切换选中
    }
  })
}

const fitView1 = () => {
  const group = _this.graph.get('group')
  const width = _this.graph.get('width') // 视窗的宽度
  const height = _this.graph.get('height') // 视窗的高度
  group.resetMatrix()
  // 内容
  const bbox = group.getBBox()
  if (bbox.width === 0 || bbox.height === 0) return
  // 视窗中间
  const viewCenter = {
    x: width / 2,
    y: height / 2
  }
  /* 内容的中点 */
  const groupCenter = {
    x: bbox.x + bbox.width / 2,
    y: bbox.y + bbox.height / 2
  }
  _this.graph.translate(viewCenter.x - groupCenter.x - 16, viewCenter.y - groupCenter.y)
}

// zoomTo = (ratio, center) => {
//   const width = _this.graph.get('width'); // 视窗的宽度
//   const height = _this.graph.get('height'); // 视窗的高度
//   const viewCenter = {
//     x: width / 2,
//     y: height / 2
//   };
//   _this.graph.zoomTo(ratio, center || viewCenter);
// };

const initGraph = () => {
  return new G6.TreeGraph({
    container: _this.nodeId,
    width: state.canvasProps.width,
    height: state.canvasProps.height,
    // zoom: 0.3, //好像不起作用
    modes: {
      default: [
        {
          type: 'collapse-expand',
          shouldUpdate: (e) => {
            return e.target.get('className') === 'collapse-icon'
          },
          onChange: (item, collapsed) => {
            const nodesStart = _this.graph.getNodes()
            nodesStart.forEach(nodeItem => _this.graph.clearItemStates(nodeItem, 'selected'))
            const icon = item.get('group')
                .findByClassName('collapse-icon')
            if (collapsed) {
              icon.attr('symbol', EXPAND_ICON)
            } else {
              icon.attr('symbol', COLLAPSE_ICON)
            }
          }
        },
        {
          type: 'drag-canvas',
          shouldUpdate: () => {
            return false
          },
          shouldEnd: () => {
            return false
          }
        }
      ]
    },
    defaultNode: {
      type: TREE_NODE,
      anchorPoints: [[0, 0.5], [1, 0.5]]
    },
    defaultEdge: {
      type: 'tree-edge'
    },
    edgeStyle: {
      default: {
        stroke: '#A3B1BF'
      }
    },
    layout: (data) => {
      return Hierarchy.compactBox(data, {
        direction: 'LR',
        getId: (d) => {
          return d.id
        },
        getWidth: () => {
          return 220
        },
        getVGap: () => {
          return 20
        },
        getHGap: () => {
          return 10
        }
      })
    }
  })
}

const _addChild = (data) => {
  const res = _getSelected()[0]._cfg.model
  const levelNum = res.level + 1
  data.level = levelNum
  const newData = data
  const y = _getSelected()[0]._cfg.bboxCache && _getSelected()[0]._cfg.bboxCache.height / 2 - 0.5
  const keyLength = res.children?.length > 0 && res.children[res.children.length - 1].key.length
  const keyNumIndex = res.children?.length > 0 && Number(res.children[res.children.length - 1]?.key[keyLength - 1])
  const keyNum = res.children?.length > 0 ? keyNumIndex + 1 : 1
  const key = `${res.id}-${keyNum}`
  newData.level = levelNum
  newData.key = key
  const currentSelectedNode = _this.graph.findAllByState('node', 'selected')?.[0]
  currentSelectedNode.get('model').collapsed = false
  const formatData = formatData(newData)
  _this.graph.addChild(formatData, currentSelectedNode)
  // 通过ID查询节点实例
  const group = currentSelectedNode.getContainer()
  const icon = group.findByClassName('collapse-icon')
  if (!icon) {
    _this.nodeBasicMethod.createNodeMarker(group, currentSelectedNode?._cfg.collapsed, currentSelectedNode.get('model').nodeWidth - 10, y)
    _this.nodeBasicMethod.afterDraw(null, group)
  } else {
    if (!icon.cfg.visible) {
      icon.attr('symbol', COLLAPSE_ICON)
      icon.cfg.visible = true
    }
  }
  // 新增结束后清除父节点的选中状态
  //  _this.graph.clearItemStates(_this._getSelected()[0], 'selected');
  const graphWidth = _this.graph.get('width')
  if (currentSelectedNode.get('model').x + currentSelectedNode.get('model').nodeWidth + 200 > graphWidth) {
    _this.graph.fitView()
  }
}

const _updateChild = (data) => {
  const res = _getSelected()[0]._cfg.model
  data.key = res.key
  if (res.level === 0 || res.level === 1) {
    _this.$Message.error(langData.base.appframe.components.currentNodeUnModified)
  } else {
    const allData = _save()
    const updateData = formatData(data, allData)
    const formatData = formatData(updateData)
    _this.graph.updateChild(formatData)

    _this.$Notify.success(langData.base.appframe.components.modifySuccess)
  }
}

const _checkRemoveStatus = () => {
  const res = _getSelected()
  return !(res[0]._cfg.model.level === 0 || res[0]._cfg.model.level === 1)
}

const _removeChild = () => {
  const res = _getSelected()
  if (!res) {
    return false
  } else if (_getSelected()[0]._cfg.model.level === 0 || _getSelected()[0]._cfg.model.level === 1) {
    _this.$Message.error(langData.base.appframe.components.undeleteCurrentNode)
    return false
  } else {
    // 查询所有选中的元素
    const currentSelectedNodeId = res?.[0]?._cfg?.id
    // //截取到父节点的id值
    const fatherIdLength = currentSelectedNodeId.length - 2
    const fatherId = currentSelectedNodeId.substr(0, fatherIdLength)
    // 根据id获取父节点实例
    const fatherNode = _this.graph.findById(fatherId)
    _this.graph.removeChild(currentSelectedNodeId)
    // 判断父节点是否还拥有子节点
    const hasChildren = fatherNode._cfg.model.children && fatherNode._cfg.model.children.length > 0
    // 若不存在子节点则删除收放图标
    if (!hasChildren) {
      fatherNode.getContainer().findByClassName('collapse-icon').cfg.visible = false
    }
    return true
  }
}

const _getSelected = () => {
  const res = _this.graph.findAllByState('node', 'selected')
  // 查询所有选中的元素

  if (res.length === 0) {
    _this.$Modal.info({
      title: '',
      content: langData.base.appframe.components.pleaseSelectOneNode
    })

    return false
  }
  return res
}
const _getParentNode = () => {
  const res = _getSelected()
  const childId = res[0].get('id')
  const parentId = childId.substr(0, childId.length - 2)
  return _this.graph.findById(parentId)
}

const _save = () => { // 获取当前图表数据
  _getParentNode()
  return _this.graph.save()
}

const _getEdges = () => {
  const edgeArr = []
  _this.graph.getEdges().map(val => {
    edgeArr.push(`${val._cfg.model.id} `)
  })
  return edgeArr
}

const _getNodes = () => {
  const nodeArr = []
  _this.graph.getNodes().map(val => {
    nodeArr.push(`${val._cfg.model.key} `)
  })
  return nodeArr
}
const render = () => {
  return (
      <div>
        <div id={_this.nodeId} style={{background: '#fff', marginLeft: '100px'}}/>
      </div>
  )
}
</script>
<style lang="">

</style> -->

<template>
  <div></div>
</template>