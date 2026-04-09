<template>
  <component :is='render'></component>
</template>

<script lang="jsx" setup>
import { Icon, Tree } from "@amix/components";
import { utils } from '@amix/tools';

const { fmtTreeData } = utils;

const _this = getCurrentInstance().proxy;

const props = defineProps([]);

const state = reactive({
  dataSource: [],
  treeSelectedOrgId: '_ALL_',
  gkCompanyTabId: '',
  height: 0
});

const userListRef = ref(null)

// 用户展开和收缩节点时，更新keys（解决keys不支持string类型值）
const handleExpand = (expandKeysValue) => {
  state.expandedKeys = expandKeysValue;
}


_this.$openLoading()
_this.$rest.get('/collection/company/allOrgTree', {}, null, 'after')
  .then((data) => {
    if(data) {
      state.dataSource = fmtTreeData(data)
    } else {
      state.dataSource = []
    }
    _this.$closeLoading()
  })

const treeOnSelect = (selectedKeys, info) => {

  if (!selectedKeys[0]) {
    state.treeSelectedOrgId = '_ALL_'
    state.gkCompanyTabId = ''
  } else {
    state.treeSelectedOrgId = selectedKeys[0]
    state.gkCompanyTabId = info.node.gkCompanyTabId
  }
}



const formReady = async (volist) => {
  _this.volist = volist;
  volist.setColumnTemplate('hireTime', (text, record, i) => {
    return (<div className="ro-under-line-false">{text}{text ? <span>个月</span> : ''}</div>)
  })
};




const tableRefresh = (orgId) => {
  state.treeSelectedOrgId = orgId
  userListRef.value.refresh()
}
const render = () => {
  nextTick(() => {
    state.height = _this.establish.parentNode.clientHeight - 28;
  });
  return (
    <div ref={instance => _this.establish = instance}>
      <Row>
        <Col span={4} style={{ maxHeight: state.height + 'px', overflowY: 'auto', marginTop: '28px' }}>
          <Tree
            showLine
            defaultExpandAll
            onExpand={handleExpand}
            onSelect={treeOnSelect}
            treeData={state.dataSource}
            fieldNames={{ children: 'children', title: 'name', key: 'levelCode' }}
          >
          </Tree>
        </Col>
        <Col span={20}>
          <div>
            <DataTable
              ref={userListRef}
              dataFormId="collection-CollOrgConfUserList"
              params={{ levelCode: state.treeSelectedOrgId, gkCompanyTabId: state.gkCompanyTabId }}
              formReady={formReady}
              autoScroll={true}
              pageSize={20}
              contextPath={'after'}
            >
            </DataTable>
          </div>
        </Col>
      </Row>
    </div>
  )
}
</script>