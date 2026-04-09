<template>
  <component :is='_render'></component>
</template>

<script lang="jsx" setup>

import {cache} from '@amix/tools';
import { onMounted } from 'vue';
import { Button } from '@amix/components';
import WorkflowProcessorConfig from '../../../../../../../appframe/Common/Workflow/Processor.json';

const props = defineProps(['readOnly', 'param']);

let _this  = getCurrentInstance().proxy;

const state = reactive({
  beforeColumns: [{
    title: '序号',
    key: 'index',
    dataIndex: 'index'
  }, {
    title: '流程名称',
    key: 'procName',
    dataIndex: 'procName'
  }, {
    title: '流程状态',
    key: 'status',
    dataIndex: 'status'
  }, {
    title: '项目编号',
    key: 'projNo',
    dataIndex: 'projNo'
  }, {
    title: '客户名称',
    key: 'custName',
    dataIndex: 'custName'
  }, {
    title: '流程开始时间',
    key: 'startTime',
    dataIndex: 'startTime'
  }, {
    title: '流程结束时间',
    key: 'finishTime',
    dataIndex: 'finishTime'
  }, {
    title: '当前处理人',
    key: 'lastAssigneeDesc',
    dataIndex: 'lastAssigneeDesc'
  }, {
    title: '操作',
    key: 'handle',
    dataIndex: 'handle',
    customRender: ({ text, record }) => <a onClick={() => goDetail(record)}>{text}</a>,
  }],
  commonColumns: [{
    title: '序号',
    key: 'index',
    dataIndex: 'index'
  }, {
    title: '流程名称',
    key: 'procName',
    dataIndex: 'procName'
  }, {
    title: '流程状态',
    key: 'status',
    dataIndex: 'status'
  }, {
    title: '项目编号',
    key: 'projNo',
    dataIndex: 'projNo'
  }, {
    title: '业务合同编号',
    key: 'contractNo',
    dataIndex: 'contractNo'
  }, {
    title: '客户名称',
    key: 'custName',
    dataIndex: 'custName'
  }, {
    title: '流程开始时间',
    key: 'startTime',
    dataIndex: 'startTime'
  }, {
    title: '流程结束时间',
    key: 'finishTime',
    dataIndex: 'finishTime'
  }, {
    title: '当前处理人',
    key: 'lastAssigneeDesc',
    dataIndex: 'lastAssigneeDesc'
  }, {
    title: '操作',
    key: 'handle',
    dataIndex: 'handle',
    customRender: ({ text, record }) => <a onClick={() => goDetail(record)}>{text}</a>,
  }],
  customerColumns: [{
    title: '序号',
    key: 'index',
    dataIndex: 'index'
  }, {
    title: '流程名称',
    key: 'procName',
    dataIndex: 'procName'
  }, {
    title: '流程状态',
    key: 'status',
    dataIndex: 'status'
  }, {
    title: '客户编号',
    key: 'custNo',
    dataIndex: 'custNo'
  }, {
    title: '客户名称',
    key: 'custName',
    dataIndex: 'custName'
  }, {
    title: '流程开始时间',
    key: 'startTime',
    dataIndex: 'startTime'
  }, {
    title: '流程结束时间',
    key: 'finishTime',
    dataIndex: 'finishTime'
  }, {
    title: '当前处理人',
    key: 'lastAssigneeDesc',
    dataIndex: 'lastAssigneeDesc'
  }, {
    title: '操作',
    key: 'handle',
    dataIndex: 'handle',
    customRender: ({ text, record }) => <a onClick={() => goDetail(record)}>{text}</a>,
  }],
  preWorkflowRelationList: [],
  midWorkflowRelationList: [],
  afterWorkflowRelationList: [],
  custWorkflowRelationList: [],
});

onMounted(() => {
  getData();
})

const goDetail = (record) => {
  const procDefKey = record.procDefKey;
  const processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.processor;
  let contextPath =''
  if(processor){
    contextPath = processor.split('/')[0]
  }
  _this.$flexTabs.open(`${record.summary}`, 'Common/Workflow/TaskProcess/HistTaskPage', {
    record:{
        procDefKey:record.procDefKey,
        taskId:record.lastTaskId,
        readOnly: true
    },
    preId: props.param.__id,
    contextPath
  })
}

const getData = () => {
  _this.$rest.post('/credit/selectProjectLedgerRelationWorkflows', {
    projManageId: props.param.projManageId
  }, null, 'pre').then(res => {
    if (res.code === '00000000') {
      const preList = res.data.preWorkflowRelationList;
      const midList = res.data.midWorkflowRelationList;
      const afterList = res.data.afterWorkflowRelationList;
      const custList = res.data.custWorkflowRelationList;
      preList && preList.length && preList.forEach((item, i) => {
        item.index = i + 1;
        item.handle = '查看详情';
      })
      midList && midList.length && midList.forEach((item, i) => {
        item.index = i + 1;
        item.handle = '查看详情';
      })
      afterList && afterList.length && afterList.forEach((item, i) => {
        item.index = i + 1;
        item.handle = '查看详情';
      })
      custList && custList.length && custList.forEach((item, i) => {
        item.index = i + 1;
        item.handle = '查看详情';
      })
      state.preWorkflowRelationList = preList;
      state.midWorkflowRelationList = midList;
      state.afterWorkflowRelationList = afterList;
      state.custWorkflowRelationList = custList;
    } else {
      _this.$message.error(res.httpMsg);
    }
  }).catch(error => {
      // 处理异常
      console.log(error.message);
  })
}
//跳转eleasing系统
const openEleasing = (type)=>{
  _this.$rest.get(`/contractLedger/getEleasingUrl/${props.param.projNo}/${type}`,undefined,undefined,'after').then(r=>{
    if(r.code==='00000000'){
      window.open(r.data,'_blank','noopener noreferrer')
    }else{
      _this.$Message.warn(r.msg)
    }
  })
}
const _render = () => {
  return (
    <>
    <div style={{margin:'10px'}}><Button type={'secondary'} onClick={()=>openEleasing('1')}>eleasing项目详情</Button></div>
   
    <Fieldset legend="流程清单" class="relatedProcess">
      <Fieldset legend="租前">
        <Table
          columns={state.beforeColumns}
          dataSource={state.preWorkflowRelationList}
          pagination={false}
        />
      </Fieldset>
      <Fieldset legend="租中">
        <Table
          columns={state.commonColumns}
          dataSource={state.midWorkflowRelationList}
          pagination={false}
        />
      </Fieldset>
      <Fieldset legend="租后">
        <Table
          columns={state.commonColumns}
          dataSource={state.afterWorkflowRelationList}
          pagination={false}
        />
      </Fieldset>
      <Fieldset legend="客户">
        <Table
          columns={state.customerColumns}
          dataSource={state.custWorkflowRelationList}
          pagination={false}
        />
      </Fieldset>
    </Fieldset>
    </>
  )
}
</script>
