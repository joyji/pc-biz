<template>
    <component :is='_renderAmixEditableTree'/>
</template>

<script setup lang="jsx">
import AmixTree from '../amixtree'
import { Spin } from 'ant-design-vue'
import { Modal, rest, Message } from '../index'
import { I18N } from "@amix/tools";
import { getComponentLangData } from '../../utils/lang';

const COMPONENT_NAME = 'RoAmixEditableTree'
defineOptions({
  name: COMPONENT_NAME,
})

const apiPrefix = '/cmon/catalog'

const treeInfo = ref(null)

const props = defineProps({
  rootCheckable: {
    type: Boolean,
    default: false
  },
  rootSelectable: {
    type: Boolean,
    default: false
  },
  nodeIdField: {
    type: String,
    default: 'nodeId'
  },
  nodeNameField: {
    type: String,
    default: 'catalogName'
  },
  nodeEnglishNameField: {
    type: String,
    default: 'catalogEnglishName'
  },
  deletable: {
    type: Boolean,
    default: true
  },
  draggable: {
    type: Boolean,
    default: true
  },
  onSelect: Function,
  onCheck: Function,
  onDrop: Function,
  directoryParam: Object,
  deleteBeforeFunc: Function,
  deleteConfirmMsg: String,
  ready: Function
})
const attrs = useAttrs()
const state = reactive({
  loading: false
})

onUpdated(() => {
  refreshTreeData()
})

onMounted(() => {
  refreshTreeData()
})

const refreshTreeData = (cb) => {
  openLoading()
  ajaxRequest(`${apiPrefix}/catalogTree`, {}, (res) => {
    const treeData = formatTreeData(res) || []
    if (treeData[0]) {
      treeData[0].isRoot = true
      treeData[0].deletable = false
      treeData[0].checkable = props.rootCheckable
      treeData[0].selectable = props.rootSelectable
    }
    closeLoading()
    treeInfo.value.refresh(treeData, cb)
  })
}

const formatTreeData = (children = []) => {
  return children.map((obj) => {
    const nameI18n = {
      zhCN: obj[props.nodeNameField],
      en: obj[props.nodeEnglishNameField]
    }
    obj.key = obj[props.nodeIdField]
    obj.title = nameI18n[I18N.lang] || nameI18n.zhCN || nameI18n.en || ''
    obj.deletable = props.deletable
    formatTreeData(obj.children)
    return obj
  })
}

const openLoading = () => {
  state.loading = true
}

const closeLoading = () => {
  state.loading = false
}

const batchDelete = (treeNodePropsList = [], execDeleteBeforeFunc = true) => {
  return new Promise((resolve, reject) => {
    const listNodeId = treeNodePropsList.map((treeNodeProps) => {
      return treeNodeProps.key
    })
    const nodeNameList = treeNodePropsList.map((treeNodeProps) => {
      return treeNodeProps.title
    })
    if (props.deleteBeforeFunc && execDeleteBeforeFunc) {
      props.deleteBeforeFunc(listNodeId, () => {
        batchDeleteConfirm(
          listNodeId,
          nodeNameList,
          resolve,
          reject
        )
      })
    } else {
      batchDeleteConfirm(
        listNodeId,
        nodeNameList,
        resolve,
        reject
      )
    }
  })
}

const batchDeleteConfirm = (listNodeId, nodeNameList, resolve, reject) => {
  Modal.confirm({
    title: getComponentLangData().prompt,
    content: (
      props.deleteConfirmMsg || getComponentLangData().areYouSureToDeleteName
    ).replace('{name}', nodeNameList.join(',')), // 删除提示
    okText: getComponentLangData().confirm,
    cancelText: getComponentLangData().cancel,
    onOk: () => {
      if (listNodeId?.length > 0) {
        ajaxRequest(
                        `${apiPrefix}/batchDeleteNode`,
                        {
                          listNodeId
                        },
                        (res) => {
                          Message.success(getComponentLangData().deleteSuccess)
                          refreshTreeData()
                          resolve({ res, listNodeId, nodeNameList })
                        },
                        (error) => {
                          Message.error(getComponentLangData().deleteFailed)
                          reject(error, listNodeId, nodeNameList)
                        }
        )
      }
    },
    onCancel: () => {

    }
  })
}

const onDelete = (treeNodeProps) => {
  if (treeNodeProps.children.length === 0) {
    batchDelete([treeNodeProps]).then(
      ({ res, listNodeId, nodeNameList }) => {
        props.deleteSuccessFunc &&
                        props.deleteSuccessFunc(listNodeId, nodeNameList)
      }
    )
  } else {
    deleteTreeNodeWhenHasSonNode(treeNodeProps, props.deleteSuccessFunc)
  }
}

const deleteTreeNodeWhenHasSonNode = (treeNodeProps, deleteSuccessFunc) => {
  Modal.confirm({
    title: getComponentLangData().prompt,
    content: getComponentLangData().beforeAreYouSureToDeleteName, // 该文件夹下存在子文件夹/文件，是否继续删除？
    okText: getComponentLangData().confirm,
    cancelText: getComponentLangData().cancel,
    onOk: () => {
      batchDelete([treeNodeProps]).then(
        ({ res, listNodeId, nodeNameList }) => {
          deleteSuccessFunc &&
                            deleteSuccessFunc(listNodeId, nodeNameList)
        }
      )
    },
    onCancel: () => {

    }
  })
}
const ready = (treeInf) => {
  treeInfo.value = treeInf
  props.ready &&
            props.ready({
              ...treeInf,
              refresh: refreshTreeData,
              openLoading,
              closeLoading,
              deleteTreeNodes: batchDelete
            })
}

const onUpgrade = (nodeProps) => {
  const nodeId = nodeProps.key
  const parentNodeId = nodeProps.__parentTreeNode.key
  ajaxRequest(
            `${apiPrefix}/upgradeNode`,
            {
              nodeId,
              parentNodeId
            },
            (res) => {
              refreshTreeData()
            }
  )
}

const onDowngrade = (nodeProps) => {
  let nearestNodeId = null
  const siblingNodes = nodeProps.__parentTreeNode.children
  const nodeIndex = siblingNodes.findIndex((siblingNode) => {
    return siblingNode === nodeProps
  })
  if (nodeIndex >= 0 && nodeIndex < siblingNodes.length) {
    if (nodeIndex === 0) {
      nearestNodeId = siblingNodes[nodeIndex + 1].key
    } else {
      nearestNodeId = siblingNodes[nodeIndex - 1].key
    }
  } else {
    return
  }
  ajaxRequest(
            `${apiPrefix}/downgradeNode`,
            {
              nodeId: nodeProps.key,
              parentNodeId: nearestNodeId
            },
            () => {
              refreshTreeData()
            }
  )
}

const onRename = (nodeProps) => {
  treeInfo.value.renameTreeNode(
    nodeProps,
    (
      oldNodeProps,
      { newName, newEnglishName },
      renameSuccessCallBack,
      renameFailCallBack
    ) => {
      // if (!newName || !newEnglishName) {
      //     if (!newName) {
      //         Message.error(getComponentLangData().zhNameNotEmpty);
      //     }
      //     if (!newEnglishName) {
      //         Message.error(getComponentLangData().enNameNotEmpty);
      //     }
      //     return;
      // }
      if (!newName) {
        Message.error(getComponentLangData().nameNotEmpty)
        return
      }
      ajaxRequest(
                    `${apiPrefix}/renameNode`,
                    {
                      nodeId: oldNodeProps.key,
                      nodeName: newName,
                      nodeEnglishName: newName
                    },
                    (res) => {
                      renameSuccessCallBack()
                      refreshTreeData()
                    },
                    (error) => {
                      renameFailCallBack()
                    }
      )
    }
  )
}

const onMoveUp = (nodeProps) => {
  const children = nodeProps.__parentTreeNode.children
  const index = children.findIndex((child) => {
    return nodeProps.key === child.key
  })
  if (index > 0) {
    ajaxRequest(
                `${apiPrefix}/moveNode`,
                {
                  nodeId: children[index - 1].key,
                  moveNodeId: children[index].key
                },
                () => {
                  children[index] = children[index - 1]
                  children[index - 1] = nodeProps
                  treeInfo.value.refresh()
                }
    )
  }
}

const onMoveDown = (nodeProps) => {
  const children = nodeProps.__parentTreeNode.children
  const index = children.findIndex((child) => {
    return nodeProps.key === child.key
  })
  if (index > -1 && index < children.length - 1) {
    ajaxRequest(
                `${apiPrefix}/moveNode`,
                {
                  nodeId: children[index + 1].key,
                  moveNodeId: children[index].key
                },
                () => {
                  children[index] = children[index + 1]
                  children[index + 1] = nodeProps
                  treeInfo.value.refresh()
                }
    )
  }
}

const addSubDirectory = (nodeProps) => {
  openLoading()
  ajaxRequest(
            `${apiPrefix}/addNode`,
            {
              parentNodeId: nodeProps.key
            },
            (nodeId) => {
              treeInfo.value.addExpandedKey(nodeProps.key)
              refreshTreeData(() => {
                const node = {
                  key: nodeId,
                  catalogName: '',
                  catalogEnglishName: ''
                }
                onRename(node)
              })
            },
            (error) => {
              Message.error(error.message)
              refreshTreeData()
            }
  )
}

const getContextMenuList = () => {
  return [
    //     {
    //     key:'upgrade',
    //     menuName: getComponentLangData().upgrade,
    //     visible: (nodeProps) => {
    //         return !nodeProps.__parentTreeNode.notTree;
    //     },
    //     disabled:(nodeProps)=>{
    //         return nodeProps.__parentTreeNode.__parentTreeNode.notTree;
    //     },
    //     onClickHandle:onUpgrade,
    // },{
    //     key:'downgrade',
    //     menuName: getComponentLangData().downgrade,
    //     visible: (nodeProps) => {
    //         return !nodeProps.__parentTreeNode.notTree;
    //     },
    //     disabled: (nodeProps) => {
    //         return nodeProps.__parentTreeNode.children.length === 1;
    //     },
    //     onClickHandle:onDowngrade,
    // },{
    //     key:'moveUp',
    //     menuName:getComponentLangData().moveUp,
    //     visible: (nodeProps) => {
    //         return !nodeProps.__parentTreeNode.notTree;
    //     },
    //     disabled:(nodeProps)=>{
    //         return nodeProps.__parentTreeNode.children[0] === nodeProps;
    //     },
    //     onClickHandle:onMoveUp,
    // },{
    //     key:'moveDown',
    //     menuName:getComponentLangData().moveDown,
    //     visible: (nodeProps) => {
    //         return !nodeProps.__parentTreeNode.notTree;
    //     },
    //     disabled:(nodeProps)=>{
    //         return nodeProps.__parentTreeNode.children[nodeProps.__parentTreeNode.children.length - 1] === nodeProps;
    //     },
    //     onClickHandle:onMoveDown,
    // },
    {
      key: 'rename',
      menuName: getComponentLangData().rename,
      visible: (nodeProps) => {
        return !nodeProps.__parentTreeNode.notTree
      },
      onClickHandle: onRename
    },
    {
      key: 'addSubDirectory',
      menuName: getComponentLangData().addSubDirectory,
      onClickHandle: addSubDirectory
    },
    {
      key: 'delete',
      menuName: getComponentLangData().delete,
      visible: (nodeProps) => {
        return nodeProps.deletable
      },
      onClickHandle: (nodeProps) => {
        treeInfo.value.deleteTreeNode(nodeProps)
      }
    }
  ]
}

const ajaxRequest = (
  url,
  otherParam,
  successCallback,
  errorCallback,
  method = 'post'
) => {
  let requestPromise = null
  if (method === 'post') {
    requestPromise = rest.post
  } else {
    requestPromise = rest.get
  }
  openLoading()
  requestPromise(url, {
    ...props.directoryParam,
    ...otherParam
  })
    .then((res) => {
      successCallback && successCallback(res)
    })
    .catch((error) => {
      if (errorCallback) {
        Message.error(error.message)
        errorCallback(error)
      } else {
        Message.error(error.message)
        errorCallback && errorCallback(error)
      }
    })
    .finally(() => {
      closeLoading()
    })
}
const opDrop = (info) => {
  openLoading()
  const dropKey = info.node.props.eventKey // to
  const dragKey = info.dragNode.props.eventKey // from
  const dropPos = info.node.props.pos.split('-')
  const category = info.node.props.category
  const dropPosition =
            info.dropPosition - Number(dropPos[dropPos.length - 1])
  let position
  if (!info.dropToGap) {
    // drop to content
    position = 'CENTER'
  } else if (dropPosition === 1) {
    // drop to bottom
    position = 'DOWN'
  } else {
    // drop to top
    position = 'UP'
  }
  const param = {
    position,
    relativeNode: dropKey,
    moveNode: dragKey,
    category
  }
  rest.post(`${apiPrefix}/docDrop`, param)
    .then((data) => {
      refreshTreeData(() => {
        closeLoading()
      })
    })
    .catch((error) => {
      Message.error(error.message)
      closeLoading()
    })
}
const _renderAmixEditableTree = () => {
  return (
            <div
                style={{
                  height: '100%',
                  background: '#ffffff',
                  minHeight: '400px'
                }}
            >
                <Spin spinning={state.loading}>
                    <AmixTree
                        {...props}
                        {...attrs}
                        onDelete={(treeNodeProps, cb) => {
                          onDelete(treeNodeProps, cb)
                        }}
                        onRename={(treeNodeProps, cb) => {
                          onRename(treeNodeProps, cb)
                        }}
                        onSelect={props.onSelect}
                        onCheck={props.onCheck}
                        ready={ready}
                        draggable={props.draggable}
                        onDrop={props.onDrop || opDrop}
                        contextMenuList={getContextMenuList()}
                    />
                </Spin>
            </div>
  )
}
</script>

<style lang="less">

</style>
