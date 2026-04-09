<template>
    <component :is="_renderAmixTree" />
</template>

<script setup lang="jsx">
import {Input, Menu, Tooltip, Tree} from 'ant-design-vue'
import {Icon} from '..'
import {getComponentLangData} from '../../utils/lang';

const COMPONENT_NAME = 'RoAmixTree'
defineOptions({
  name: COMPONENT_NAME,
})

const { TreeNode } = Tree
const contextMenuItemHeight = 30

const divRef = ref(null)
const contextMenuId = ref('amixtree' + new Date().getTime())
const treeNodeMap = ref(new Map())
const firstLoad = ref(true)
const props = defineProps({
  defaultCheckedKeys: {
    type: Array,
    default: () => []
  },
  defaultExpandedKeys: {
    type: Array,
    default: () => []
  },
  defaultSelectedKeys: {
    type: Array,
    default: () => []
  },
  expandedRoot: {
    type: Boolean,
    default: true
  },
  nodeNameField: {
    type: String,
    default: 'catalogName'
  },
  nodeEnglishNameField: {
    type: String,
    default: 'catalogEnglishName'
  },
  contextMenuList: {
    type: Array,
    default: () => []
  },
  showContextMenu: {
    type: Boolean,
    default: true
  },
  amixTreeData: Array,
  onCheck: Function,
  onExpand: Function,
  onSelect: Function,
  defaultSelectFirstSelectableNode: Boolean,
  ready: Function,
  onRename: Function,
  onDelete: Function
})
const attrs = useAttrs()
const getTreeNodesWithoutParent = (treeNodes = []) => {
  if (treeNodes.length === 0) {
    return []
  }
  return treeNodes.map((treeNode) => {
    const newTreeNode = {
      ...treeNode,
      __parentTreeNode: undefined
    }
    newTreeNode.children = getTreeNodesWithoutParent(treeNode.children)
    return newTreeNode
  })
}
const deepCloneTreeNodes = (treeNodes) => {
  const newTreeNodes = getTreeNodesWithoutParent(treeNodes)
  return JSON.parse(JSON.stringify(newTreeNodes || []))
}
const state = reactive({
  rightClickNodeTreeItem: {
    pageX: '',
    pageY: '',
    nodeProps: null
  },
  amixTreeData: deepCloneTreeNodes(props.amixTreeData),
  renameNode: {},
  checkedKeys: [],
  selectedKeys: [],
  expandedKeys: []
})

onUpdated(() => {
  if (state.rightClickNodeTreeItem.nodeProps !== null) {
    document.querySelector(`#${contextMenuId.value}`)?.focus?.()
  }
  const newCheckedKeys = filterStateKeys(state.checkedKeys, state.amixTreeData)
  const newSelectedKeys = filterStateKeys(state.selectedKeys, state.amixTreeData)
  const newExpandedKeys = filterStateKeys(state.expandedKeys, state.amixTreeData)
  if (state.checkedKeys.length !== newCheckedKeys.length) {
    state.checkedKeys = newCheckedKeys
    props.onCheck && props.onCheck({
      checked: [...newCheckedKeys]
    })
  }
  if (newSelectedKeys.length !== state.selectedKeys.length) {
    state.selectedKeys = newSelectedKeys
    props.onSelect && props.onSelect([...newSelectedKeys])
  }
  if (newExpandedKeys.length !== state.expandedKeys.length) {
    state.expandedKeys = newExpandedKeys
    props.onExpand && props.onExpand([...newExpandedKeys])
  }
  firstLoadFunc()
})
// 数据初次加载完成函数  处理默认选择和默认展开props参数
const firstLoadFunc = () => {
  if (state.amixTreeData.length > 0 && firstLoad.value) {
    let checkedKeys = []
    let expandedKeys = []
    let selectedKeys = []
    firstLoad.value = false
    if (props.defaultSelectFirstSelectableNode) {
      const firstSelectableNode = findFirstSelectableNode(state.amixTreeData)
      if (firstSelectableNode) {
        selectedKeys.push(firstSelectableNode.key)
        expandedKeys.push(...(getParentKeyArrayByChildKeyArray(selectedKeys)))
      }
    }
    if (props.defaultSelectedKeys.length > 0) {
      selectedKeys = [...props.defaultSelectedKeys]
      expandedKeys.push(...(getParentKeyArrayByChildKeyArray(props.defaultSelectedKeys)))
    }
    if (props.defaultCheckedKeys.length > 0) {
      checkedKeys = [...props.defaultCheckedKeys]
      expandedKeys.push(...getParentKeyArrayByChildKeyArray(props.defaultCheckedKeys))
    }
    if (props.defaultExpandedKeys.length > 0) {
      expandedKeys.push(...(getParentKeyArrayByChildKeyArray(props.defaultExpandedKeys)))
    }
    if (props.expandedRoot) {
      expandedKeys.push(state.amixTreeData[0].key)
    }
    // 去重
    selectedKeys = [...new Set(selectedKeys)]
    checkedKeys = [...new Set(checkedKeys)]
    expandedKeys = [...new Set(expandedKeys)]

    props.onSelect && props.onSelect([...selectedKeys])
    props.onCheck && props.onCheck({
      checked: [...checkedKeys]
    })
    props.onExpand && props.onExpand([...expandedKeys])
    state.selectedKeys = selectedKeys
    state.checkedKeys = checkedKeys
    state.expandedKeys = expandedKeys
  }
}

const findFirstSelectableNode = (children) => {
  if (children && children.length > 0) {
    for (const child of children) {
      if (child.selectable !== false) {
        return child
      }
      const selectedNode = findFirstSelectableNode(child.children)
      if (selectedNode) {
        return selectedNode
      }
    }
  }
  return null
}

const getParentKeyArrayByChildKeyArray = (childKeyArray) => {
  const parentKeySet = new Set()
  childKeyArray.forEach((childKey) => {
    addParentKeySet(childKey, parentKeySet)
  })
  return [...parentKeySet]
}

const addParentKeySet = (key, keySet) => {
  const parentNode = treeNodeMap.value.get(key).__parentTreeNode
  if (!parentNode.notTree) {
    keySet.add(parentNode.key)
    addParentKeySet(parentNode.key, keySet)
  }
}

const refresh = (treeData, cb) => {
  if (treeData) {
    state.amixTreeData = deepCloneTreeNodes(treeData)
    state.renameNode = {}
    cb && cb()
  } else {
    state.renameNode = {}
    cb && cb()
  }
}

const filterStateKeys = (stateKeys = [], treeData = []) => {
  const filterFunction = (key, treeNodes) => {
    if (!treeNodes || treeNodes.length === 0) {
      return false
    }
    return treeNodes.some((treeNode) => {
      return treeNode.key === key || filterFunction(key, treeNode.children)
    })
  }
  return stateKeys.filter((key) => {
    return filterFunction(key, treeData)
  })
}

const treeNodeOnRightClick = e => {
  if (state.renameNode.key) {
    // 若在重命名则不展示右键菜单
    return
  }

  state.rightClickNodeTreeItem = {
    pageX: e.event.pageX,
    pageY: e.event.pageY,
    nodeProps: getTreeNode(e.node.props.eventKey)
  }
}

const getCheckedTreeNode = () => {
  return state.checkedKeys.map((key) => {
    return treeNodeMap.value.get(key)
  })
}

const renameTreeNode = (nodeProps, renameCallBack) => {
  state.renameNode = {
    key: nodeProps.key,
    name: nodeProps[props.nodeNameField],
    englishName: nodeProps[props.nodeEnglishNameField],
    nameFocus: false,
    englishNameFocus: false,
    renameCallBack: () => {
      const newName = (state.renameNode.name || '').trim()
      const newEnglishName = (state.renameNode.englishName || '').trim()
      state.renameNode = {
        ...state.renameNode,
        name: newName,
        englishName: newEnglishName,
        nameFocus: false,
        englishNameFocus: false
      }
      renameCallBack(nodeProps, {
        newName,
        newEnglishName
      }, renameSuccessCallBack, renameFailCallBack)
    }
  }
}

const renameInputOnChange = (e) => {
  let name = e.target.value || ''
  if (name.indexOf(' ') === 0) {
    name = name.trim()
  }

  state.renameNode = {
    ...state.renameNode,
    name
  }
}

const onRenameInputFocus = ({ nameFocus = false, englishNameFocus = false }) => {
  if (nameFocus) {
    document.getElementsByClassName('amixTree-nameInput')[0].select()
  }
  if (englishNameFocus) {
    document.getElementsByClassName('amixTree-engNameInput')[0].select()
  }
  state.renameNode = {
    ...state.renameNode,
    nameFocus,
    englishNameFocus
  }
}

const onRenameInputBlur = () => {
  state.renameNode = {
    ...state.renameNode,
    nameFocus: false,
    englishNameFocus: false
  }
  setTimeout(() => {
    if (!state.renameNode.nameFocus && !state.renameNode.englishNameFocus) {
      state.renameNode.renameCallBack()
    }
  }, 50)
}

const renameEnglishInputOnChange = (e) => {
  let englishName = e.target.value || ''
  if (englishName.indexOf(' ') === 0) {
    englishName = englishName.trim()
  }
  state.renameNode = {
    ...state.renameNode,
    englishName
  }
}

const renameSuccessCallBack = () => {
  state.renameNode = {}
}

const renameFailCallBack = () => {
  state.renameNode = {}
}

const getTreeNode = (key) => {
  return treeNodeMap.value.get(key)
}

const hideContextMenu = () => {
  state.rightClickNodeTreeItem = {
    pageX: '',
    pageY: '',
    nodeProps: null
  }
}

const getNodeTreeRightClickMenu = () => {
  if (state.rightClickNodeTreeItem.nodeProps === null) {
    return null
  }
  const { pageX, pageY } = { ...state.rightClickNodeTreeItem }
  let visibleMenuNum = 0
  props.contextMenuList.forEach((contextMenu) => {
    if (typeof contextMenu.visible === 'function' && !contextMenu.visible(state.rightClickNodeTreeItem.nodeProps)) {
      return
    }
    if (contextMenu.visible === false) {
      return
    }
    visibleMenuNum++
  })
  const contextMenuHeight = visibleMenuNum * contextMenuItemHeight + 5
  const clientRect = divRef.value.getBoundingClientRect()
  const tmpStyle = {
    left: pageX - clientRect.left + 5 + 'px',
    top: pageY - clientRect.bottom + 'px'
  }
  // 若body高度不够则向上展开
  if (document.body.clientHeight - pageY - contextMenuHeight < 0) {
    tmpStyle.top = tmpStyle.top - contextMenuHeight + 'px'
  }
  return (
            <div style={{ overflow: 'visible', position: 'relative' }} >
                <div
                    style={tmpStyle}
                    tabIndex={0}
                    hidefocus='true'
                    class='amix-tree-context-menu'
                    onBlur={hideContextMenu}
                    id={contextMenuId.value}
                >
                    <Menu
                        onClick={hideContextMenu}
                    >
                        {props.contextMenuList.map((menu) => {
                          return getMenuItem(menu)
                        })}
                    </Menu>
                </div>
            </div>
  )
}

const getMenuItem = (menu) => {
  const nodeProps = state.rightClickNodeTreeItem.nodeProps
  if (typeof menu.visible === 'function' && !menu.visible(nodeProps)) {
    return null
  }
  if (menu.visible === false) {
    return null
  }
  let disabled
  if (typeof menu.disabled === 'function') {
    disabled = menu.disabled(nodeProps)
  } else {
    disabled = menu.disabled || false
  }
  return (
            <Menu.Item
                key={menu.key}
                onClick={() => {
                  onContextMenuClick(menu)
                }}
                disabled={disabled}
            >
                {menu.menuName}
            </Menu.Item>
  )
}

const onSelect = (selectedKeys = []) => {
  let selectKey
  let newCheckedKeys
  if (selectedKeys.length === 0) {
    selectKey = state.selectedKeys[0]
  } else {
    selectKey = selectedKeys[0]
  }
  if (state.checkedKeys.includes(selectKey)) {
    newCheckedKeys = state.checkedKeys.filter((checkKey) => {
      return checkKey !== selectKey
    })
  } else {
    newCheckedKeys = [...state.checkedKeys]
    newCheckedKeys.push(selectKey)
  }
  state.selectedKeys = selectedKeys
  state.checkedKeys = newCheckedKeys
  props.onSelect && props.onSelect(selectedKeys)
  props.onCheck && props.onCheck({
    checked: [...newCheckedKeys]
  })
}

const onCheck = (checkParam) => {
  state.checkedKeys = checkParam.checked
  props.onCheck && props.onCheck(checkParam)
}

const onExpand = (expandedKeys, { expanded, node }) => {
  state.expandedKeys = expandedKeys
  props.onExpand && props.onExpand(expandedKeys, { expanded, node })
}

const onContextMenuClick = (menu) => {
  menu.onClickHandle(state.rightClickNodeTreeItem.nodeProps)
}

const onDelete = (treeNodeProps) => {
  props.onDelete && props.onDelete(treeNodeProps)
}

const filterTreeNode = (treeNodes = [], treeNodeProps = {}) => {
  if (!treeNodes.length) {
    return []
  }
  return treeNodes.map((treeNode) => {
    treeNode.children = filterTreeNode(treeNode.children, treeNodeProps)
    return treeNode
  }).filter((treeNode) => {
    return treeNode?.key !== treeNodeProps?.key
  })
}

const addExpandedKey = (key) => {
  if (!state.expandedKeys.includes(key)) {
    state.expandedKeys.push(key)
  }
}

const renderTreeNode = (treeNodes, parentTreeNode) => {
  const treeNodeList = treeNodes || []
  if (!parentTreeNode) {
    parentTreeNode = {
      notTree: true
    }
    parentTreeNode.children = treeNodes
  }
  return treeNodeList.map((treeNode) => {
    treeNode.__parentTreeNode = parentTreeNode
    treeNodeMap.value.set(treeNode.key, treeNode)
    const { deletable = true } = treeNode
    return (
                <TreeNode
                    icon={({ expanded }) => {
                      if (expanded) {
                        return <Icon type='Icon-Form-Direction-Unfold-Nomal' />
                      } else {
                        return <Icon type='Icon-Form-Direction-Unfold-Nomal' />
                      }
                    }}
                    {...treeNode}
                    key={treeNode.key}
                    title={
                        <span>
                            {state.renameNode.key === treeNode.key ? (
                                <>
                                    <Tooltip
                                        title={
                                            getComponentLangData().name
                                        }
                                    >
                                        <Input
                                            maxLength={200}
                                            class='amixTree-nameInput'
                                            onFocus={() => {
                                              onRenameInputFocus({
                                                nameFocus: true
                                              })
                                            }}
                                            placeholder={
                                                getComponentLangData().name
                                            }
                                            style={{ width: '30%' }}
                                            value={state.renameNode.name}
                                            size={'small'}
                                            onChange={renameInputOnChange}
                                            onBlur={onRenameInputBlur}
                                            onKeyPress={e => {
                                              if (
                                                e.nativeEvent.key ===
                                                    'Enter'
                                              ) {
                                                state.renameNode.renameCallBack()
                                              }
                                            }}
                                            autoFocus={true}
                                        />
                                    </Tooltip>
                                    <Tooltip
                                        title={
                                            getComponentLangData().enName
                                        }
                                    >
                                        <Input
                                            class='amixTree-engNameInput'
                                            maxLength={200}
                                            onFocus={() => {
                                              onRenameInputFocus({
                                                englishNameFocus: true
                                              })
                                            }}
                                            placeholder={
                                                getComponentLangData().enName
                                            }
                                            style={{
                                              width: '30%',
                                              display: 'none'
                                            }}
                                            value={
                                                getComponentLangData().englishName
                                            }
                                            size={'small'}
                                            onChange={
                                                renameEnglishInputOnChange
                                            }
                                            onBlur={onRenameInputBlur}
                                            onKeyPress={e => {
                                              if (
                                                e.nativeEvent.key ===
                                                    'Enter'
                                              ) {
                                                state.renameNode.renameCallBack()
                                              }
                                            }}
                                        />
                                    </Tooltip>
                                </>
                            ) : (
                                <Tooltip
                                    title={treeNode.title}
                                    placement={'topLeft'}
                                >
                                    <span
                                        onDoubleClick={() =>
                                          treeNode.__parentTreeNode.notTree
                                            ? ''
                                            : props.onRename(treeNode)
                                        }
                                    >
                                        {treeNode.title}
                                    </span>
                                    {/* onDoubleClick={()=>props.onRename(treeNode)} 双击改名的点击事件 */}
                                </Tooltip>
                            )}
                            {props.onDelete && deletable
                              ? (
                                <Icon
                                    type='close-circle'
                                    style={{ marginLeft: '5px' }}
                                    onClick={(event) => {
                                      event.stopPropagation()
                                      onDelete(treeNode)
                                    }}
                                />
                                )
                              : null}
                        </span>
                    }
                >
                    {renderTreeNode(treeNode.children, treeNode)}
                </TreeNode>
    )
  })
}
props.ready && props.ready({
  refresh,
  deleteTreeNode: onDelete,
  getTreeNode,
  renameTreeNode,
  getCheckedTreeNode,
  addExpandedKey
})
const _renderAmixTree = () => {
  treeNodeMap.value = new Map()
  return (
            <div class='amix-tree-with-context-menu' ref={(ref) => divRef.value = ref}>
                <Tree
                    showIcon
                    checkable
                    checkStrictly={true}
                    {...props}
                    {...attrs}
                    onRightClick={props.showContextMenu ? treeNodeOnRightClick : undefined}
                    selectedKeys={state.selectedKeys}
                    checkedKeys={state.checkedKeys}
                    expandedKeys={state.expandedKeys}
                    onSelect={onSelect}
                    onCheck={onCheck}
                    onExpand={onExpand}
                    style={{ height: '100%' }}
                >
                    {renderTreeNode(state.amixTreeData)}
                </Tree>
                {getNodeTreeRightClickMenu()}
            </div>
  )
}
</script>

<style lang="less">
  @import url('./style/index.less');
</style>
