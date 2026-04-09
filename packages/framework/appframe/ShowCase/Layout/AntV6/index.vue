<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2022-04-27 14:30:49
 * @LastEditors: rhuang
 * @Description:步骤条导航
-->
<!-- <template>
  <component :is="renderAntV6"/>
</template>
<script lang="jsx" setup>
import G6 from '@antv/g6'
import Hierarchy from '@antv/hierarchy'

const TreeData = {
  name: 'Modeling Methods',
  children: [{
    name: 'Classification',
    children: [{
      name: 'Logistic regression'
    }, {
      name: 'Linear discriminant analysis'
    }, {
      name: 'Rules'
    }, {
      name: 'Decision trees'
    }, {
      name: 'Naive Bayes'
    }, {
      name: 'K nearest neighbor'
    }, {
      name: 'Probabilistic neural network'
    }, {
      name: 'Support vector machine'
    }]
  }, {
    name: 'Consensus',
    children: [{
      name: 'Models diversity',
      children: [{
        name: 'Different initializations'
      }, {
        name: 'Different parameter choices'
      }, {
        name: 'Different architectures'
      }, {
        name: 'Different modeling methods'
      }, {
        name: 'Different training sets'
      }, {
        name: 'Different feature sets'
      }]
    }, {
      name: 'Methods',
      children: [{
        name: 'Classifier selection'
      }, {
        name: 'Classifier fusion'
      }]
    }, {
      name: 'Common',
      children: [{
        name: 'Bagging'
      }, {
        name: 'Boosting'
      }, {
        name: 'AdaBoost'
      }]
    }]
  }, {
    name: 'Regression',
    children: [{
      name: 'Multiple linear regression'
    }, {
      name: 'Partial least squares'
    }, {
      name: 'Multi-layer feedforward neural network'
    }, {
      name: 'General regression neural network'
    }, {
      name: 'Support vector regression'
    }]
  }]
}

const COLLAPSE_ICON = function COLLAPSE_ICON(x, y, r) {
  return [['M', x, y], ['a', r, r, 0, 1, 0, r * 2, 0], ['a', r, r, 0, 1, 0, -r * 2, 0], ['M', x + 2, y], ['L', x + 2 * r - 2, y]]
}
const EXPAND_ICON = function EXPAND_ICON(x, y, r) {
  return [['M', x, y], ['a', r, r, 0, 1, 0, r * 2, 0], ['a', r, r, 0, 1, 0, -r * 2, 0], ['M', x + 2, y], ['L', x + 2 * r - 2, y], ['M', x + r, y - r + 2], ['L', x + r, y + r - 2]]
}

onMounted(
    () => {
      G6.registerNode('tree-node', {
        drawShape: function drawShape(cfg, group) {
          const rect = group.addShape('rect', {
            attrs: {
              fill: '#fff',
              stroke: '#666'
            }
          })
          const content = cfg.name.replace(/(.{19})/g, '$1\n')
          const text = group.addShape('text', {
            attrs: {
              text: content,
              x: 0,
              y: 0,
              textAlign: 'left',
              textBaseline: 'middle',
              fill: '#666'
            }
          })
          const bbox = text.getBBox()
          const hasChildren = cfg.children && cfg.children.length > 0
          if (hasChildren) {
            group.addShape('marker', {
              attrs: {
                x: bbox.maxX + 6,
                y: bbox.minX + bbox.height / 2 - 6,
                r: 6,
                symbol: COLLAPSE_ICON,
                stroke: '#666',
                lineWidth: 2
              },
              className: 'collapse-icon'
            })
          }
          rect.attr({
            x: bbox.minX - 4,
            y: bbox.minY - 6,
            width: bbox.width + (hasChildren ? 26 : 8),
            height: bbox.height + 12
          })
          return rect
        }
      }, 'single-shape')
      renderG6()
    }
)

const renderG6 = () => {
  // 初始化G6图
  const graph = new G6.TreeGraph({
    container: 'mountNode',
    width: window.innerWidth,
    height: window.innerHeight,
    modes: {
      default: [{
        type: 'collapse-expand',
        onChange: function onChange(item, collapsed) {
          const data = item.get('model').data
          const icon = item.get('group').findByClassName('collapse-icon')
          if (collapsed) {
            icon.attr('symbol', EXPAND_ICON)
          } else {
            icon.attr('symbol', COLLAPSE_ICON)
          }
          data.collapsed = collapsed
          return true
        }
      }, 'drag-canvas', 'zoom-canvas']
    },
    defaultNode: {
      shape: 'tree-node',
      anchorPoints: [[0, 0.5], [1, 0.5]]
    },
    defaultEdge: {
      shape: 'cubic-horizontal'
    },
    edgeStyle: {
      default: {
        stroke: '#A3B1BF'
      }
    },
    layout: function layout(data) {
      return Hierarchy.compactBox(data, {
        direction: 'LR',
        getId: function getId(d) {
          return d.id
        },
        getHeight: function getHeight() {
          return 16
        },
        getWidth: function getWidth() {
          return 16
        },
        getVGap: function getVGap() {
          return 20
        },
        getHGap: function getHGap() {
          return 80
        }
      })
    }
  })
  G6.Util.traverseTree(TreeData, function (item) {
    item.id = item.name
  })
  graph.data(TreeData)
  graph.render()
  graph.fitView()
}
const renderAntV6 = () => {
  return (
      <div id="mountNode"></div>
  )
}
</script>
<style lang="less">

</style> -->

<template>
  <div></div>
</template>