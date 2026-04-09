<!--
 * @Author: xhan4
 * @Date: 2022-03-29 10:46:56
 * @LastEditTime: 2023-12-07 18:32:48
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:树图导航
-->
<template>
  <component :is="_renderTreeViewCase"/>
</template>
<script lang="jsx" setup>

import TreeDetail from '@/framework/treedetail'

let _this  = getCurrentInstance().proxy

const attrs = useAttrs()
console.log(attrs, 'attrs')
const state = reactive({
  type: 'treeDetail'
})
_this.$openLoading()
_this.$rest.get('/base/params/itemsTree/DemoTree').then((data) => {
  // console.log(data);
  state.dataSource = data
  _this.$closeLoading()
})
const treeOnSelect = (nodeCtx, node) => {
  const selectedNode = node.selectedNodes[0]
  if (!selectedNode) return
  const key = selectedNode.key
  console.log('nodeCtx', nodeCtx)
  console.log(langData.base.appframe.showCase.data, node)
  switch (key) {
    case '1010':
      _this.$Notify.info({
        message: '1010',
        description: langData.base.appframe.showCase.mainContract
      })
      break
    case '1020':
      _this.$Notify.info({
        message: '1020',
        description: langData.base.appframe.showCase.notMainContract
      })
      break
    case '1051':
      _this.$Notify.info({
        message: '1051',
        description: langData.base.appframe.showCase.testContract
      })
      break
    case '105101':
      _this.$Notify.info({
        message: '105101',
        description: langData.base.appframe.showCase.testBeforeContract
      })
      break
    case '10510101':
      _this.$Notify.info({
        message: '10510101',
        description: langData.base.appframe.showCase.hitTestContract
      })
      break
    case '105102':
      _this.$Notify.info({
        message: '105102',
        description: langData.base.appframe.showCase.afterTestingContract
      })
      break
    case '10510201':
      _this.$Notify.info({
        message: '10510201',
        description: langData.base.appframe.showCase.afterTestingContract
      })
      break
    case '105103':
      _this.$Notify.info({
        message: '105103',
        description: langData.base.appframe.showCase.beforeRentContract
      })
      break
    case '10510301':
      _this.$Notify.info({
        message: '10510301',
        description:
        langData.base.appframe.showCase.supplementaryAgreementToRent
      })
      break
    default:
      break
  }
}

const treeDetailOnSelect = (nodeCtx, node) => {
  const selectedNode = node.selectedNodes[0]
  if (!selectedNode) return
  const nodeValue = selectedNode.props.value
  // console.log('nodeCtx',nodeCtx);
  // console.log('node数据', nodeValue);
  switch (nodeValue.code) {
    case '1010':
      nodeCtx.openDetail('ShowCase/Guide/HelloWord')
      break
    case '1020':
      nodeCtx.openDetail(<div>{langData.base.appframe.showCase.thisIs}</div>)
      break
    case '1030':
      nodeCtx.openDetail(
          <DataTable
              dataFormId="demo-BeanPersonList"
              params={{code: 'BeanPersonList'}}
          />
      )
      break
    default:
      if (nodeValue.value) {
        nodeCtx.openDetail(nodeValue.value)
      } else {
        _this.$Message.error(langData.base.appframe.showCase.ofPage)
      }
      break
  }
}

const changeTree = (type) => {
  state.type = type
}

const renderTreeCoponent = () => {
  if (state.type === 'tree') {
    return (
        <Tree
            showLine
            defaultExpandedKeys={['1051', '105101']}
            defaultSelectedKeys={['1051']}
            onSelect={treeOnSelect}
            // dataSource={treeData}
            // nodeTitle="groupName"
            // nodeKey="groupCode"
            // childrenKey="childGroup"
            // nodeTitle="title" nodeKey="id" childrenKey="children">
        ></Tree>
    )
  } else if (state.type === 'treeSelect') {
    return (
        <div style={{marginTop: '50px', marginLeft: '50px'}}>
          <TreeSelect
              // options={treeSelect} // 自定义数据的时候，可以使用这种方式导入
              param={{
                // 获取已经在模版中配置好的数据时，采用传递参数的形式
                dataFormId: 'customer-EnterpriseCustomerInfo',
                params: {custId: 'PAC0000108'}
              }}
              nodeTitle="name"
              nodeKey="sortCode"
              onChange={(value) => (state.treeSelectValue = value)}
              value={state.treeSelectValue || ''}
              item={{
                elementUIHint: {
                  htmlStyle: '{}',
                  dictCodeTreeFull: true,
                  dictCodeMode: 'DictCode',
                  dictCodeLazy: true
                },
                code: 'gbIndustry'
              }}
              dictCodeTreeLeafOnly
              // readOnly
              // disabledContainer
          ></TreeSelect>
        </div>
    )
  }
  return (
      <TreeDetail
          // showLine
          defaultExpandedKeys={['10', '20']}
          defaultSelectedKeys={['1010']}
          treeSpan={6}
          detailSpan={18}
          onSelect={treeDetailOnSelect}
          dataSource={state.dataSource}
          nodeTitle="value.name"
          nodeKey="value.code"
          childrenKey="children"
      ></TreeDetail>
  )
}

const _renderTreeViewCase = () => {
  return (
      <div>
        <div style={{height: '30px', margin: '5px'}}>
          {/* <Button style={{ marginLeft: 5 }} type='primary' onClick={() => this.changeTree('tree')}>Tree</Button> */}
          <Button
              style={{marginLeft: '5px'}}
              type="primary"
              onClick={() => changeTree('treeSelect')}
          >
            TreeSelect
          </Button>
          <Button
              style={{marginLeft: '5px'}}
              type="primary"
              onClick={() => changeTree('treeDetail')}
          >
            TreeDetail
          </Button>
        </div>
        {renderTreeCoponent()}
      </div>
  )
}
</script>
<style lang="">
</style>
