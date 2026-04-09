<template>
  <component :is="_renderTreeDetail" />
</template>
<script lang="jsx" setup>
import { Suspense, watch } from 'vue'
import { Col, Modal, Row, Tree } from "@amix/components"
import { objectFuncs } from '@amix/tools'
import config from '../../lib/config';
import { useAppStore } from '@/stores/app'
import { Teleport } from 'vue';

const store = useAppStore()

const treeLeaveConfirm = config.treeLeaveConfirm;

const props = defineProps({
  nodeTitle: {
    type: String,
    default: 'title'
  },
  nodeKey: {
    type: String,
    default: 'key'
  },
  childrenKey: {
    type: String,
    default: 'children'
  },
  size: {
    type: String,
    default: 'default'
  },
  treeSpan: {
    type: Number,
    default: 8
  },
  detailSpan: {
    type: Number,
    default: 16
  },
  tooltip: String,
  dataSource: Array,
  selectedKeys: Array,
  defaultSelectedKeys: Array,
  didMount: Function,
  onSelect: Function,
  callback: Function,
  isCache: {
    type: Boolean,
    default: true
  },
  renderTitle: {
    type: String,
    default: ''
  },
  isRender: {
    type: Boolean,
    default: false
  },
  readOnly: {
    type: Boolean,
    default: false
  },
  fixedMenu: {
    type: Boolean,
    default: true
  }
})
const attrs = useAttrs()
const state = reactive({
  detail: new Map(),
  param: {},
  selectedKeys: props.selectedKeys || props.defaultSelectedKeys || [],
  expandedKeys: [],
  defaultExpandedKeys: [],
  autoExpandParent: true,
  select: null,
  topFixedDom: null
})
const { proxy } = getCurrentInstance()
const instanceRef = ref(null)
const _this = proxy

const parseUrl = () => {
  const hash = window.location.hash;
  let paramStr = '';
  let param = {};
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]));
    param = (paramStr && JSON.parse(paramStr)) || {};
  } catch (e) {
    console.log(langData.base.appframe.common.browserParmException, e)
  }
  return param.__id;
};
_this.id = parseUrl();

onBeforeMount(() => {

})

onMounted(() => {
  props.didMount && props.didMount({
    openDetail: _openDetail,
    getSelectedKeys: _getSelectedKeys
  })
  const target = !props.readOnly && document.getElementById(`${_this.id}-treeDetail-content`)?.parentNode;
  if (target) {
    target.style.display = 'flex';
    target.style.flexDirection = 'column-reverse';
    state.topFixedDom = target
  }
})

watch(() => props.selectedKeys, (newSelectedKeys, oldSelectedKeys) => {
  if (Array.isArray(props.selectedKeys) && newSelectedKeys.length !== state.selectedKeys.length) {
    state.selectedKeys = newSelectedKeys
  }
})

const _getObject = (obj, fields) => {
  return fields.filter((field) => !!field).reduce((a, b) => {
    const tempB = b.replace(/\W/g, '')
    return a && a[tempB]
  }, obj)
}

const _openDetail = (com, param) => {
  let detail;
  const stateDetail = state.detail;
  if (typeof com === 'string') {
    com = com.trim();
    const detailCom = stateDetail.get(com)
    if (props.isCache && com && detailCom) {
      detail = detailCom
    } else {
      const getCom = () => import(/* @vite-ignore */`../../../app/${com}`)
        .catch(() => import(/* @vite-ignore */`../../../appframe/${com}`)
          .catch(err => {
            console.log(err);
            throw err;
          })
          .catch(() => import(/* @vite-ignore */`../../framework/Container/NotFound`)))
      const Obj = defineAsyncComponent(() => {
        return new Promise((resolve) => {
          getCom().then(result => {
            resolve(result.default)
          })
        })
      })
      // 防止组件出现缓存
      detail = <Obj key={com} />
    }
    stateDetail.set(com, detail)
    state.param = param
    state.detail = stateDetail
    state.select = com
  } else {
    detail = com
    const key = detail?.key || Math.uuid()
    stateDetail.set(key, detail)
    state.detail = stateDetail
    state.param = param
    state.select = key
  }
}

const _getSelectedKeys = () => {
  return state.selectedKeys
}

const _jump = (selectedKeys, selectedNodes) => {
  if (!selectedKeys.length) {
    return;
  }
  if (!(selectedNodes.selectedNodes[0].props)) {
    selectedNodes.selectedNodes[0].props = selectedNodes.selectedNodes[0];
  }
  props.onSelect && props.onSelect({
    selectedKeys,
    openDetail: _openDetail
  }, selectedNodes)
}
const _onSelect = (selectedKeys, selectedNodes) => {
  document.getElementById('left-border')?.scrollIntoView()
  let selectedKeysNew = selectedKeys
  let expandedKeys = state.expandedKeys
  const defaultExpandedKeys = state.defaultExpandedKeys
  const selectedNodesNew = selectedNodes
  const _selectedNodes = selectedNodes.selectedNodes[0]?.props
  // 如果有子节点,将选中的节点替换成子节点的值
  if (_selectedNodes && _selectedNodes.children && _selectedNodes.children.length > 0) {
    defaultExpandedKeys.push(_selectedNodes.children[0].key)
    expandedKeys = selectedKeys
    selectedNodesNew.selectedNodes = _selectedNodes.children
    selectedKeysNew = [_selectedNodes.children[0].key]
  }
  const comData = store.comData;
  // 判断是否需要弹出提示框
  if (Object.keys(comData).some(s => s.split('-').includes(_this.$param().__id)) && treeLeaveConfirm) {
    Modal.confirm({
      title: '温馨提示',
      content: '您有未保存信息，是否确认离开？',
      onOk: () => {
        state.selectedKeys = selectedKeysNew
        state.defaultExpandedKeys = defaultExpandedKeys
        state.expandedKeys = expandedKeys
        _jump(selectedKeysNew, selectedNodesNew)
      },
      okText: langData.base.src.components.ok,
      cancelText: langData.base.src.components.cancel
    })
  } else {
    state.selectedKeys = selectedKeysNew
    state.defaultExpandedKeys = defaultExpandedKeys
    state.expandedKeys = expandedKeys
    _jump(selectedKeysNew, selectedNodesNew)
  }
}

const _getCurInst = () => {
  return instanceRef.value
}
const _treeOnExpand = (expandedKeys) => {
  state.expandedKeys = expandedKeys;
  state.autoExpandParent = false
};
const _getDefaultDetail = (value, key) => {
  return h(<div id={key} style={{ display: state.select === key ? '' : 'none' }}></div>, {},
    h(value, {
      ...state.param,
      ...attrs,
      callback: props.callback,
      ref: instanceRef
    })
  )
}
const getDetail = () => {
  const renderList = []
  // 切换是否刷新 isCache 控制
  if (props.isCache) {
    state.detail.forEach((value, key) => {
      if (!value) {
        return null
      }
      renderList.push(
        <Suspense>
          {{
            fallback: () => null,
            default: () => _getDefaultDetail(value, key)
          }}
        </Suspense>
      )
    })
  } else {
    state.detail.forEach((value, key) => {
      if (!value) {
        return null
      }
      if (key === state.select) {
        renderList.push(
          <Suspense>
            {{
              fallback: () => null,
              default: () => _getDefaultDetail(value, key)
            }}
          </Suspense>
        )
      }
    })
  }
  return renderList;
}
const _renderTreeDetail = () => {
  const treeStyle = props.fixedMenu ? { position: 'sticky', top: 0 } : {};
  return (
    !props.isRender ?
      <Row style={{ position: 'relative' }} wrap={false}>
        <Col span={props.treeSpan} id="left-border" style={{ minWidth: '112px' }}>
          <div style={treeStyle}>
            <Tree
              {...objectFuncs.filterProps({ ...props, ...attrs }, ['onSelect', 'onExpand'])}
              showLine={false}
              onSelect={_onSelect}
              expandedKeys={state.expandedKeys}
              selectedKeys={state.selectedKeys}
              onExpand={_treeOnExpand}
              autoExpandParent={state.autoExpandParent}
              defaultExpandedKeys={state.defaultExpandedKeys}
            />
          </div>
        </Col>
        <Col span={props.detailSpan}>
          {getDetail()}
        </Col>
      </Row>
      :
      <>
        {!props.readOnly && state.topFixedDom &&
          <Teleport to={state.topFixedDom}>
            <TopFixed title={props.renderTitle} id={`${_this.id}-treeDetail`} />
          </Teleport>
        }
        <Row id={`${_this.id}-treeDetail-content`}>
          <Col span={props.treeSpan} id="left-border">
            <div style={treeStyle}>
              <Tree
                {...objectFuncs.filterProps({ ...props, ...attrs }, ['onSelect', 'onExpand'])}
                showLine={false}
                onSelect={_onSelect}
                expandedKeys={state.expandedKeys}
                selectedKeys={state.selectedKeys}
                onExpand={_treeOnExpand}
                autoExpandParent={state.autoExpandParent}
                defaultExpandedKeys={state.defaultExpandedKeys}
              />
            </div>
          </Col>
          <Col span={props.detailSpan}>
            {getDetail()}
          </Col>
        </Row>
      </>
  )
}
</script>
<style lang="less"></style>
