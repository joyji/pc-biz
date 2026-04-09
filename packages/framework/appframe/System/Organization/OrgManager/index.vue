<template>
  <component :is="_renderOrgManager" />
</template>

<script lang="jsx" setup>
import { rest ,Spin} from '@amix/components';
import OrgInfo from './OrgInfo'

import {utils} from '@amix/tools'
const { fmtTreeData } = utils

let _this  = getCurrentInstance().proxy;

const props = defineProps({
  refresh: {
    type: Function
  },
  getOrgManagerSelectedRows: Function,
  selectionType: String,
  disableAutoScroll: Boolean,
  useTreeScroll: Boolean
})
const state = reactive({
  dataSource: [],
  expandedKeys:[],
  treeSelectedOrgId: '_ALL_',
  loading:true,
})
const systemTableRef = ref(null)
const treeHeight = ref('auto')

onMounted(() => {
  reloadTree()
})

//用户展开和收缩节点时，更新keys（解决keys不支持string类型值）
const handleExpand = (expandKeysValue) => {
  state.expandedKeys=expandKeysValue;
}

const reloadTree = () => {
  
  _this.$rest.get('/org/allOrgTree')
    .then((res) => {
      state.expandedKeys=res.data.map(i=>i.value.code)
      if(res.code==='00000000'){
        state.dataSource = fmtTreeData(res.data) 
      }
      state.loading = false;
    }).catch(e=>{
      state.loading = false;
    })
}

const treeOnSelect = (selectedKeys, info) => {
  if (!selectedKeys || !selectedKeys[0]) {
    state.treeSelectedOrgId = '_ALL_'
  } else {
    state.treeSelectedOrgId = selectedKeys[0]
  }
}

const formReady = (voList) => {
  _this.voList = voList
  _this.voList.addButton([
    // {
    //   name: langData.base.appframe.system.add,
    //   type: 'primary',
    //   icon: 'Icon-Btn-Add-2',
    //   onClick: openOrgInfo
    // }, {
    //   name: langData.base.appframe.system.delete,
    //   selectBind: true,
    //   danger: true,
    //   onClick: deleteOrg
    // },
    // {
    //   name: '更新',
    //   type: 'primary',
    //   onClick: sync
    // }
    ])
}

const dataReady = (voList) => {
  if (props.useTreeScroll && systemTableRef.value) {
     nextTick(() => {
      const height = systemTableRef.value.offsetHeight;
      const flag =  height - 60;
      treeHeight.value = flag ? flag + 'px' : height + 'px';
     })
  }
  
  // _this.voList.setColumnTemplate('name', (text, record, i) => {
  //   return (<a onClick={() => editOrgInfo(record)}>{text}</a>)
  // })
}

const openOrgInfo = (row) => {
  openOrgInfoModal(null, langData.base.appframe.system.addInstitutionInformation, state.treeSelectedOrgId)
}

const editOrgInfo = (row) => {
  const curId = row.id ? row.id : null
  const curName = row.name ? row.name : langData.base.appframe.system.institutions
  _this.$flexTabs && _this.$flexTabs.open(`${langData.base.appframe.system.viewInformationAbout}-${curName}`, 'System/Organization/OrgManager/OrgTab', {
    orgId: curId,
    defaultParentOrgId: state.treeSelectedOrgId
  })
}

const openOrgInfoModal = (orgId, title, defaultParentOrgId) => {
  _this.$openModal(<OrgInfo />, {
    title,
    orgId,
    defaultParentOrgId,
    width: '35%',
    defaultButton: true,
    refresh: () => tableRefresh(state.treeSelectedOrgId),
    onOk: (a, b, btn) => {
      b.orgInfoSave((err, value) => {
        if (!err) {
          a.close()
          tableRefresh(defaultParentOrgId)
        } else {
          btn.setDisabled(false)
        }
      })
    },
    onCancel(a, b) {
    }
  })
}

const deleteOrg = () => {
  const selectedRows = _this.voList.getSelectedRows()
  if (selectedRows.length < 1) {
    _this.$Message.info(langData.base.appframe.system.pleaseSelectOneLine)
    return
  }

  _this.$Modal.confirm({
    title: langData.base.appframe.system.deleteConfirm,
    content: `${langData.base.appframe.system.areYouSureToDelete.replace('{name}', selectedRows[0].name)}`,
    onOk: () => {
      _this.voList.deleteRows(selectedRows)
    },
    onCancel: () => {

    }
  })
}

const sync = () => {
  console.log(_this);
  _this.$Modal.confirm({
    title: '操作提示',
    content: '是否获取OneID平台最新组织架构',
    okText: '确认',
    cancelText: '取消',
    onOk: () => {
      state.loading = true;
      rest.post('/org/sync').then((data) => {
        state.loading = false;
        _this.$Message.success('是否获取OneID平台最新组织架构');

      }).catch(e => {
        _this.$Message.error('更新失败,' + e.message);
        state.loading = false;


      })
    },
    onCancel() {
    }
  })
  
}

const viewAll = () => {
  _this.$refresh()
}

const tableRefresh = (orgId) => {
  reloadTree()
  if (!orgId) {
    orgId = '_ALL_'
  }
  state.treeSelectedOrgId = orgId
  _this.voList.refresh()
}

const selectRow = () => {
  const rows = _this.voList.getAllSelectedRows();
  props.getOrgManagerSelectedRows&&props.getOrgManagerSelectedRows(rows);
}

const _renderOrgManager = () => {
  const treeStyle = props.useTreeScroll && {height: treeHeight.value, overflowY: 'auto'} || {}
  return (
    <Spin spinning={state.loading}>
      <Row>
        <Col span={4} style={treeStyle}>
          <a onClick={viewAll}> <Icon type="profile" />{langData.base.appframe.system.allInstitutions}</a>
          <Tree
            showLine
            expandedKeys={state.expandedKeys}
            onExpand={handleExpand}
            onSelect={treeOnSelect}
            treeData={state.dataSource}
            fieldNames={{children:'children',title:'name',key:'code'}} 
          >
          </Tree>
        </Col>
        <Col span={20}>
          <div ref={systemTableRef}>
            <DataTable
              dataFormId="system-OrgList"
              params={{ orgId: state.treeSelectedOrgId }}
              formReady={formReady}
              dataReady={dataReady}
              onSelectRow={selectRow}
              canSelect
              autoScroll={true}
              selectionType={props.selectionType}
              disableAutoScroll={props.disableAutoScroll}
            />
          </div>
        </Col>
      </Row>
    </Spin>

  )
}
</script>
<style lang="less"></style>
