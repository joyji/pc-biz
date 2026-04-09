<!--
 * @Author: xhan4
 * @Date: 2022-04-06 10:46:56
 * @LastEditTime: 2023-12-08 10:32:05
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description:CommonIconList
-->
<template>
  <component :is="_renderCommonIconList"/>
</template>
<script lang="jsx" setup>
import {Fieldset} from "@amix/components"

const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;
const props = defineProps({
})
_this.generalButton = [
  {case: {type: 'primary',name:'新增' },level:'强',code:"<Button type='primary'>新增</Button>"},
  {case: {type: 'success',name:'保存' },level:'强',code:"<Button type='success'>保存</Button>"},
  {case: {type: 'primary',name:'修改' },level:'强',code:"<Button type='primary'>修改</Button>"},
  {case: {type: 'primary',name:'提交' },level:'强',code:"<Button type='primary'>新增</Button>"},
  {case: {type: 'abolish',name:'作废' },level:'强',code:"<Button type='abolish'>作废</Button>"},
  {case: {type: 'primary',name:'删除' },level:'强',code:"<Button type='primary'>删除</Button>"},
  {case: {type: 'primary',name:'搜索' },level:'强',code:"<Button type='primary'>搜索</Button>"},
  {case: {type: 'primary',name:'确定' },level:'强',code:"<Button type='primary'>确定</Button>"},
  {case: {type: 'primary',name:'克隆' },level:'强',code:"<Button type='primary'>克隆</Button>"},
  {case: {type: 'primary',name:'取消' },level:'强',code:"<Button type='primary'>取消</Button>"},
  {case: {type: 'primary',name:'上线' },level:'强',code:"<Button type='primary'>上线</Button>"},
  {case: {type: 'primary',name:'查看详情' },level:'强',code:"<Button type='primary'>查看详情</Button>"},
  {case: {type: 'primary',name:'新增类按钮，如：添加授权' },level:'强',code:"<Button type='primary'>添加授权</Button>"},
  {case: {type: 'primary',name:'取消类按钮，如：取消授权' },level:'强',code:"<Button type='primary'>取消授权</Button>"},
  {case: {type: 'primary',name:'修改类按钮，如：修改授权' },level:'强',code:"<Button type='primary'>修改授权</Button>"},



  
]
_this.secondaryButton = [
  {case: {type: 'secondary',name:'重置' },level:'弱',code:"<Button type='secondary'>重置</Button>"},
  {case: {type: 'secondary',name:'品牌关联' },level:'弱',code:"<Button type='secondary'>品牌关联</Button>"},
  {case: {type: 'secondary',name:'导入' },level:'弱',code:"<Button type='secondary'>导入</Button>"},
  {case: {type: 'secondary',name:'导出' },level:'弱',code:"<Button type='secondary'>导出</Button>"},
  {case: {type: 'secondary',name:'下载' },level:'弱',code:"<Button type='secondary'>下载</Button>"},
  {case: {type: 'secondary',name:'操作记录' },level:'弱',code:"<Button type='secondary'>操作记录</Button>"},
  {case: {type: 'secondary',name:'产品简介' },level:'弱',code:"<Button type='secondary'>产品简介</Button>"},
]
_this.thirdlyButton = [
  {case: {type: 'thirdly',name:'历史合作信息' },level:'次',code:"<Button type='thirdly'>历史合作信息</Button>"},
  {case: {type: 'thirdly',name:'刷新风险敞口' },level:'次',code:"<Button type='thirdly'>刷新风险敞口</Button>"},
  {case: {type: 'thirdly',name:'查看历史准入' },level:'次',code:"<Button type='thirdly'>查看历史准入</Button>"},
  {case: {type: 'thirdly',name:'汇法查询' },level:'次',code:"<Button type='thirdly'>汇法查询</Button>"},
]
_this.columns = [
  {title: '案例', dataIndex: 'case', key: 'case'},
  {title: '级别', dataIndex: 'level', key: 'level'},
  {title: '代码', dataIndex: 'code', key: 'code'}
]

const _renderCommonIconList = () => {
  const genBut = _this.generalButton.map((item, index) => {
    return {
      ...item,
      key: index,
      level:(<span style={{color:'rgb(22, 119, 255)'}}>{item.level}</span>),
      case: (<Button type={item.case.type}>{item.case.name}</Button>)
    }
  })
  const genBut1 = _this.secondaryButton.map((item, index) => {
    return {
      ...item,
      key: index,
      level:(<span style={{color:'#FF9A2E'}}>{item.level}</span>),
      case: (<Button type={item.case.type}>{item.case.name}</Button>)
    }
  })
  const genBut2 = _this.thirdlyButton.map((item, index) => {
    return {
      ...item,
      key: index,
      level:(<span>{item.level}</span>),
      case: (<Button type={item.case.type}>{item.case.name}</Button>)
    }
  })
  return (
      <div class={`${_prefix}-common-icon-list`}>
        <Fieldset legend={'强按钮'}>
          <Table
              columns={_this.columns}
              pagination={false}
              size='small'
              dataSource={genBut}
          />
        </Fieldset>
        <Fieldset legend={'弱按钮'}>
          <Table
              columns={_this.columns}
              pagination={false}
              size='small'
              dataSource={genBut1}
          />
        </Fieldset>
        <Fieldset legend={'次按钮'}>
          <Table
              columns={_this.columns}
              pagination={false}
              size='small'
              dataSource={genBut2}
          />
        </Fieldset>
      </div>
  )
}
</script>
<style lang="less">
@import url('./style/index.less');
</style>
