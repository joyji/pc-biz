<template>
    <component :is="render" />
</template>
<script lang="jsx" setup>
import { nextTick, onMounted, reactive,onBeforeUnmount, watch, watchEffect } from 'vue';
import TableComp from './TableComp.vue';
import {cache} from '@amix/tools'
import WorkflowProcessorConfig from '../../Workflow/Processor.json'
import  { formatDate } from '@amix/tools/src/utils';
import * as dataForm from "../../../../../components/utils/dataform";
import { assistTool } from '@amix/components';
import { Switch, Tooltip } from 'ant-design-vue';
import PendingListTable from './PendingListTable.vue';


import PendingSearch from './PendingSearch.vue';
import { getButtonPermissions } from '@amix/components/utils/permissions';
import numeral from 'numeral'
let _this  = getCurrentInstance().proxy;
const attrs = useAttrs()
const props = defineProps({
    height: {
        type: Number
    },
    calcHeight: {
        type: Function
    },
    setTotal:{
      type:Function
    }
})

const state = reactive({
    height: props.height,
    //是否流程分组
    checked: true,
    open: false,
    //表格参数
    params: {},
    //分组表格所有数据
    data: [],
    //加载状态效果
    loading: true,
    flowClassificationDTOList:[],
    dataSource:[],
    dataList:[],
    refreshUnGroupList:false,//刷新未分组列表
    refreshGroupList:false,//刷新分组列表
})
// const listRef = ref({})
// const PendingSearchRef = ref(null)

//#region websocket 处理长连接，监听服务端传过来的消息，并刷新首页待办数据
  _this.ws = null;
  const userId = cache.getUser().id; 
  let apiUrl=`/todo/webSocket/${userId}`;  
  apiUrl= _this.$rest.getRequestURL(apiUrl,true,'workflow')

  //WebSocket与普通的请求所用协议有所不同，ws等同于http，wss等同于https    
  if(apiUrl.startsWith('http')){
    apiUrl=location.protocol == "https:"?apiUrl.replace("https:","wss:"):apiUrl.replace("http:","ws:");
  }
  else{//本地dev 调试
    let protocol=location.protocol == "http:"?"ws:" :"wss:";
    let host='gateway-in.stg.rosino.com';//本地调试使用stg1环境
    apiUrl=`${protocol}//${host}${apiUrl}`;
  }
  // console.log('apiUrl:',apiUrl);

  const websocketOnopen = () => {
    // console.log("WebSocket连接成功");
  }
  const websocketOnerror = (e) => {
    // console.log("WebSocket连接发生错误");
    reconnect();
  }
  const websocketOnmessage = (e) => {     
    // console.log("-----接收消息-------",e);
    if (e.data == 'todo') { //待办数据
        refresh();
    } 
  }
  const websocketOnclose = (e) => {
    // console.log("-----websocketOnclose-------",e);
    reconnect()
  }
  let lockReconnect = false;
  const reconnect = (text) => {
    if (lockReconnect) return
    lockReconnect = true
    //没连接上会一直重连，设置延迟避免请求过多
    setTimeout(function () {
      // console.info('尝试重连...')
      initWebSocket()
      lockReconnect = false;
    }, 5000)
  }

  //处理消息通知，实时抓取
  const initWebSocket = () => {  
    _this.ws = new WebSocket(apiUrl);
    //websocketOnopen;//打开
    _this.ws.onopen = () => {
    console.log("WebSocket连接成功");
    }
    //websocketOnerror;//报错执行重新连接
    _this.ws.onerror   = (e) => {
     //console.log("WebSocket连接发生错误");
      reconnect();
    }
    // _this.ws.onmessage = websocketOnmessage;
    _this.ws.onmessage = (e) => { 
      if(e.data == 'todo'){
        init();//刷新分组列表数据
        if(!state.checked){
          window.refreshUnGroupList=true; //标记为需要刷新未分组列表
        }
        // if(state.checked){
        //   window.refreshGroupList=true;
        // }else{
        //   window.refreshUnGroupList=true; 
        // }
      }
    };
    _this.ws.onclose = websocketOnclose;
  }
//#endregion

const refresh = () => {  
  init()
  if (state.checked) {
    if(_this.searchInstance){
      _this.searchInstance.refresh()
    }else{
      window.refreshGroupList=true;//标记为需要刷新分组列表
    }
  } else { 
    if(_this.instance){
      _this.instance.refresh();
    }else{ 
      window.refreshUnGroupList=true;
    }
  }
}
let timer1=null 
onMounted(()=>{
  init()

  initWebSocket();

  timer1=setInterval(() => { 
    if(state.checked){
      if(window.refreshGroupList && _this.searchInstance){
        _this.searchInstance.refresh();
        window.refreshGroupList=false;
    }
    }else{
      if(window.refreshUnGroupList && _this.instance){
        _this.instance.refresh();
        window.refreshUnGroupList=false;
    }
    }
  }, 3000);
})

onBeforeUnmount(() => {
  _this.ws?.close()
  _this.ws=null;
  timer1 && clearInterval(timer1)
})


const init = () => {
  _this.$rest.get(`/user/behaviors/my/behaviors/MyFlowConfig/showFlowGroup`,undefined,undefined,'config').then(res=>{
    state.checked= res.value!=='N'
  })
  getCommonDataList().then(response=>{
    const originRes = response && typeof response === "string" ? JSON.parse(response) : response;
    state.dataSource = originRes.body.dataList
    nextTick(()=>{
      //处理分组列表高度为0 的问题
      props.calcHeight();
    })
    props.setTotal(originRes.body.totalRowCount)
    getFlowClassification(originRes.body.dataList).then(res=>{
      state.dataList =res;
    }).catch(e=>{
      state.loading = false;
      _this.$Message.error(e.message||'获取待办数据失败')
    })
  }).catch(e=>{
    state.loading = false;
    _this.$Message.error(e.message||'获取待办数据失败')
  })
}

const getCommonDataList = () =>{
    return dataForm.getDataList(
        '/dataform/data/list',
        'workflow-PendingTaskList',
        '1=1',"1=1",0,0,0,'workflow'
      );
} 
const getFlowClassification = async() =>{
  return new Promise(async(resolve,reject)=>{
    _this.$rest.get('/todo/getTodoFlowClassification',undefined,undefined,'config').then((res)=>{
        if(res.code ==='00000000'){
            let flowClassificationDTOList = res.data.flowClassificationDTOList.filter(i=>getButtonPermissions([],i.permitCode));
            let flowClassificationMappingDTOList = res.data.flowClassificationMappingDTOList;
           Promise.all( flowClassificationDTOList.map((flowClassification) => {
                       return getTableCom(flowClassification,flowClassificationMappingDTOList)
                    })).then(res=>{
                      resolve(res)
                      state.loading = false;
                    }).catch(e=>{
                      state.loading = false;
                      reject(e)
                    })
        }
    }).catch(e=>{
        reject(e)
        state.loading = false;
    })
  })

}

const searchRef = ref(null)
const tableRef = ref(null)

watch(
    () => props.height,
    (newHeight, oldHeight) => {
        if (newHeight !== oldHeight) {
            state.height = newHeight
        }
    }
)
const getTableCom = async(flowClassification,flowClassificationMappingDTOList) => {
  return new Promise(async(resolve,reject)=>{

      let commomColumn = [{
    title: '流程描述',
    dataIndex: 'summary',
    customRender: ({ text, record }) => <Tooltip title={text}><a onClick={() => openTodoEditor(record)}>{text}</a></Tooltip>,
    ellipsis: true,
    width: '30%'
  },
  {
    title:'流程名称',
    dataIndex:'procName',
    width: '30%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '发起人',
    dataIndex: 'sponsor',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },

  {
    title: '当前处理人',
    dataIndex: 'lastAssigneeDesc',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '任务到达时间',
    dataIndex: 'arrivalTime',
    sorter: (a, b) => (new Date(a['arrivalTime']) - new Date(b['arrivalTime'])),
    width: '20%',
    customRender:({text,record})=><Tooltip title={record.stayTime}><div class='singleRow'>{text}</div></Tooltip>
  },


]

  let projectCreditColumn= [{
    title: '流程描述',
    dataIndex: 'summary',
    customRender: ({ text, record }) => <Tooltip title={text}><a onClick={() => openTodoEditor(record)}>{text}</a></Tooltip>,
    ellipsis: true,
    width: '30%'
  },{
    title:'流程名称',
    dataIndex:'procName',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '信审经办',
    dataIndex: 'creditManager',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '项目经理',
    dataIndex: 'projectManager',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title:<Tooltip title={'业务方向（细分）'} ><div class="singleRow">业务方向（细分）</div></Tooltip>,
    dataIndex: 'businessDirection',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '当前处理人',
    dataIndex: 'lastAssigneeDesc',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '任务到达时间',
    dataIndex: 'arrivalTime',
    sorter: (a, b) => (new Date(a['arrivalTime']) - new Date(b['arrivalTime'])),
    width: '20%',
    customRender:({text,record})=><Tooltip title={record.stayTime}><div class='singleRow'>{text}</div></Tooltip>
  },
  // {
  //   title: '当前审批节点',
  //   dataIndex: 'curTaskName',
  //   width: '20%'
  // }
]

let contractExecutionAndChangeColumn= [{
    title: '流程描述',
    dataIndex: 'summary',
    customRender: ({ text, record }) => <Tooltip title={text}><a onClick={() => openTodoEditor(record)}>{text}</a></Tooltip>,
    ellipsis: true,
    width: '30%'
  },{
    title:'流程名称',
    dataIndex:'procName',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },{
    title:'项目编号',
    dataIndex:'projectNo',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '商务经办',
    dataIndex: 'businessManager',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '发起人',
    dataIndex: 'sponsor',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title:<Tooltip title={'业务方向（细分）'} ><div class="singleRow">业务方向（细分）</div></Tooltip>,
    dataIndex: 'businessDirection',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '当前处理人',
    dataIndex: 'lastAssigneeDesc',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '任务到达时间',
    dataIndex: 'arrivalTime',
    sorter: (a, b) => (new Date(a['arrivalTime']) - new Date(b['arrivalTime'])),
    width: '20%',
    customRender:({text,record})=><Tooltip title={record.stayTime}><div class='singleRow'>{text}</div></Tooltip>
  },
  // {
  //   title: '当前审批节点',
  //   dataIndex: 'curTaskName',
  //   width: '20%'
  // }
]

let contractSignColumn = [{
    title: '流程描述',
    dataIndex: 'summary',
    customRender: ({ text, record }) => <Tooltip title={text}><a onClick={() => openTodoEditor(record)}>{text}</a></Tooltip>,
    ellipsis: true,
    width: '30%'
  },{
    title:'项目编号',
    dataIndex:'projectNo',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '商务经办',
    dataIndex: 'businessManager',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '发起人',
    dataIndex: 'sponsor',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: <Tooltip title={'业务方向（细分）'} ><div class="singleRow">业务方向（细分）</div></Tooltip>,
    dataIndex: 'businessDirection',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '当前处理人',
    dataIndex: 'lastAssigneeDesc',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '任务到达时间',
    dataIndex: 'arrivalTime',
    sorter: (a, b) => (new Date(a['arrivalTime']) - new Date(b['arrivalTime'])),
    width: '20%',
    customRender:({text,record})=><Tooltip title={record.stayTime}><div class='singleRow'>{text}</div></Tooltip>
  },
  // {
  //   title: '当前审批节点',
  //   dataIndex: 'curTaskName',
  //   width: '20%'
  // }
]

let investmentColumn = [{
    title: '流程描述',
    dataIndex: 'summary',
    customRender: ({ text, record }) => <Tooltip title={text}><a onClick={() => openTodoEditor(record)}>{text}</a></Tooltip>,
    ellipsis: true,
    width: '30%'
  },{
    title: <Tooltip title={'投放次数'}><div class='singleRow'>投放次数</div></Tooltip>,
    dataIndex:'deliveryTimes',
    width: '10%'

  },
  {
    title: <Tooltip title={'合同金额'}><div class='singleRow'>合同金额</div></Tooltip>,
    dataIndex: 'contractAmt',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={numeral(text).format('0,0.00')}><div style={{whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{numeral(text).format('0,0.00')}</div></Tooltip>
  },
  {
    title: '商务经办',
    dataIndex: 'businessManager',
    width: '15%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>
  },
  {
    title: '项目经理',
    dataIndex: 'projectManager',
    width: '15%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '当前处理人',
    dataIndex: 'lastAssigneeDesc',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '任务到达时间',
    dataIndex: 'arrivalTime',
    sorter: (a, b) => (new Date(a['arrivalTime']) - new Date(b['arrivalTime'])),
    width: '20%',
    customRender:({text,record})=><Tooltip title={record.stayTime}><div class='singleRow'>{text}</div></Tooltip>
  }
]
let afterManagementColumn = [{
    title: '流程描述',
    dataIndex: 'summary',
    customRender: ({ text, record }) => <Tooltip title={text}><a onClick={() => openTodoEditor(record)}>{text}</a></Tooltip>,
    ellipsis: true,
    width: '30%'
  },{
    title:'流程名称',
    dataIndex:'procName',
    width: '30%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,

  },
  {
    title: '发起人',
    dataIndex: 'sponsorVirName',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '到达当前处理人时间',
    dataIndex: 'arrivalUserTime',
    width: '10%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '当前处理人',
    dataIndex: 'lastAssigneeDesc',
    width: '20%',
    customRender: ({ text, record }) => <Tooltip title={text}><div class='singleRow'>{text}</div></Tooltip>,
  },
  {
    title: '任务到达时间',
    dataIndex: 'arrivalTime',
    sorter: (a, b) => (new Date(a['arrivalTime']) - new Date(b['arrivalTime'])),
    width: '20%',
    customRender:({text,record})=><Tooltip title={record.stayTime}><div class='singleRow'>{text}</div></Tooltip>
  }
]
  let flowItemCodeList = flowClassificationMappingDTOList.filter(item => item.flowClassificationCode === flowClassification.flowClassificationCode).map(item => item.flowItemCode)
  switch(flowClassification.flowClassificationCode){
    //项目授信
    case "ProjectCredit":{
      let taskIds = state.dataSource.filter(item => flowItemCodeList.includes(item.procDefKey)).map(item=>item.taskId)
      let dataSource = []
      let dict = [];
      if(taskIds.length>0){
        try{
          let res =await _this.$rest.post('/forward/dataform/data/list',{
          form:'workflow-ProjectCreditTaskList',
          param:assistTool.serializeParam({taskIds:taskIds.join(',')}),
          sort:'1=1',
          size:0,
          index:0,
          filterMap:{}
        },undefined,'pre')
     
        dataSource = res.body.dataList.map(item=>{
        return {...item,businessDirection:item.businessDirection&&res.dict['BusinessDetail'].find(i=>i.code===item.businessDirection)?.['name']}
      });
        }catch(e){
          dataSource = []
        }
        
      }

      resolve({dataSource,column:projectCreditColumn,flowClassification})
      break;
    }
    //合同出具/变更
    case "ContractExecutionAndChange":{
      let taskIds = state.dataSource.filter(item => flowItemCodeList.includes(item.procDefKey)).map(item=>item.taskId)
      let dataSource = []
      let dict = [];
      if(taskIds.length>0){
        try{
          let res =await _this.$rest.post('/forward/dataform/data/list',{
          form:'workflow-ContractIssuedTaskList',
          param:assistTool.serializeParam({taskIds:taskIds.join(',')}),
          sort:'1=1',
          size:0,
          index:0,
          filterMap:{}
        },undefined,'mid')
  
      dataSource = res.body.dataList.map(item=>{
        return {...item,businessDirection:item.businessDirection&&res.dict['BusinessDetail'].find(i=>i.code===item.businessDirection)?.['name']}
      });
        }catch(e){
          dataSource = []
        }
      
    }
      resolve({dataSource,column:contractExecutionAndChangeColumn,flowClassification})
      break;
    }
    //合同签约
    case "ContractSign":{
      let taskIds = state.dataSource.filter(item => flowItemCodeList.includes(item.procDefKey)).map(item=>item.taskId)
      let dataSource = []
      let dict = [];
      if(taskIds.length>0){
        try{
        let res =await _this.$rest.post('/forward/dataform/data/list',{
          form:'workflow-ContractSignTaskList',
          param:assistTool.serializeParam({taskIds:taskIds.join(',')}),
          sort:'1=1',
          size:0,
          index:0,
          filterMap:{}
        },undefined,'mid')
        dataSource = res.body.dataList.map(item=>{
        return {...item,businessDirection:item.businessDirection&&res.dict['BusinessDetail'].find(i=>i.code===item.businessDirection)?.['name']}
      });
    }catch(e){
      dataSource = []
    }
    }
      resolve({dataSource,column:contractSignColumn,flowClassification})
      break;
    }
    //投放
    case "Investment":{
      let taskIds = state.dataSource.filter(item => flowItemCodeList.includes(item.procDefKey)).map(item=>item.taskId)
      let dataSource = []
      let dict = [];
      if(taskIds.length>0){
        try{
        let res =await _this.$rest.post('/forward/dataform/data/list',{
          form:'workflow-DeliveryTaskList',
          param:assistTool.serializeParam({taskIds:taskIds.join(',')}),
          sort:'1=1',
          size:0,
          index:0,
          filterMap:{}
        },undefined,'after')
   
        dataSource = res.body.dataList.map(item=>{
        return {...item,businessDirection:item.businessDirection&&res.dict['BusinessDetail'].find(i=>i.code===item.businessDirection)?.['name']}
      });
    }catch(e){
      dataSource = []
    }
  }
      resolve({dataSource,column:investmentColumn,flowClassification})
      break;
    }
    case 'AfterManagement':{
      let taskIds = state.dataSource.filter(item => flowItemCodeList.includes(item.procDefKey)).map(item=>item.taskId)
      let dataSource = []
      let dict = [];
      if(taskIds.length>0){
        try{
        let res =await _this.$rest.post('/forward/dataform/data/list',{
          form:'workflow-AfterOnHireTaskList',
          param:assistTool.serializeParam({taskIds:taskIds.join(',')}),
          sort:'1=1',
          size:0,
          index:0,
          filterMap:{}
        },undefined,'after')
    
        dataSource = res.body.dataList.map(item=>{
        return {...item,businessDirection:item.businessDirection&&res.dict['BusinessDetail'].find(i=>i.code===item.businessDirection)?.['name']}
      });
    }catch(e){
      dataSource = []
    }
    }
      resolve({dataSource,column:afterManagementColumn,flowClassification})
      break;
    }
    default:{
      //其他：按照到达时间倒序
     let dataSource = state.dataSource.filter(item => flowItemCodeList.includes(item.procDefKey)).sort((a,b)=>new Date(b.arrivalTime)-new Date(a.arrivalTime));
     resolve ({dataSource,column:commomColumn,flowClassification})
     break
    }
    
  }
    
})
}
const handlerMouseover = () => {
    state.open = true;
}

const handlerMouseout = () => {
    state.open = false;
}

const openTodoEditor = (record) => {
    //发起合同出具待办
    if(record.objectType==="ContractIssuanceTODO"){
      let data = JSON.parse(record.pageParam)
      _this.$rest.get(`/credit/getTBmlpProjManage/${data.projNo}`,undefined,undefined,'pre').then(res=>{
        console.log(res);
        if(res.code==='00000000'){
          _this.$flexTabs.open(record.summary,'Mid/Contract/Issue',{
            record:{...res.data,...data},
            tooltip: record.procName + '：' + record.summary
          })
        }
      })
    return 
  }
  const taskId = record.taskId;
  const userId = cache.getUser().id;
  const tabs = _this.$flexTabs.getTabs();
  const taskIdArr = tabs.filter(fit => fit.param?.record?.taskId !== undefined).map(item => item.param.record.taskId);
  if (taskIdArr.contains(taskId)) {
    const tabsObj = tabs.filter(fit => fit.param?.record?.taskId === taskId)[0];
    _this.$flexTabs.open(tabsObj);
    return
  }
      const summary = record.summary;
        // 如果待办类型是流程
        const defKey = record.procDefKey;
        _this.$rest.get(`/workflow/query/workflowTask/${taskId}`, {}, {}, 'workflow')
          .then((res) => {
            let data = {}
                if(res.code==='00000000'){
                  data = res.data
                }else{
                  return ;
                }
            if (data.finishTime) {
              _this.$Message.info('该任务已处理,请刷新页面');
              return '';
            } else {
              // if (data.assignee !== null && data.assignee !== userId && data.workflowSolicits===null) {
              if (data.assignee !== null && data.assignee !== userId && data.authFrom && !data.authFrom.contains(data.assignee)) {
                if(data.workflowSolicits==undefined || data.workflowSolicits==null){
                  _this.$Message.info('该任务已被签收,请刷新页面');
                  return '';
                }else {
                  let solicit =false;
                  for(let i=0;i<data.workflowSolicits.length;i++){
                    if(data.workflowSolicits[i].askFor==userId){
                      solicit=true;
                      break;
                    }
                  }
                  if(!solicit){
                    _this.$Message.info('该任务已被签收,请刷新页面');
                    return '';
                  }
                }
              }
              const params = {
                taskId: taskId,
                userId
              };

              if (data.assignee == null && data.owner == null && data.workflowCandidates != null && defKey !== "CaseCollProcess") {// 防止征求意见 时 被征求人触发签收
                if (data.workflowCandidates.length > 1) {
                  _this.$Modal.confirm({
                    title: '流程认领确认',
                    content: `确定认领此流程吗？认领后此节点其他人将无法操作！`,
                    onOk: () => {
                      _this.$rest.post("/workflow/task/pageClaimTask", params, undefined, 'workflow').then(() => {
                        openDetail(defKey, summary, record, taskId);
                      }).catch(() => {
                        _this.$Message.error('签收失败');
                      });
                    }
                  });
                } else {
                  _this.$rest.post("/workflow/task/pageClaimTask", params, undefined, 'workflow').then(() => {
                    openDetail(defKey, summary, record, taskId);
                  }).catch(() => {
                    _this.$Message.error('签收失败');
                  });
                }
              } else {
                openDetail(defKey, summary, record, taskId);
              }
            }
          });
};


const openDetail = (defKey,summary,record,taskId) => {
  /**
   * 请勿在此写if else
   * 自定义流程处理器请到app/Common/Workflow/Processor.json中配置
   */
  let processorUrl = '';
  WorkflowProcessorConfig.forEach(element => {
    if (element.key && defKey === element.key) {
      processorUrl = element.processor;
    }
  });
  if (processorUrl !== '') {
    _this.$flexTabs.open(summary, processorUrl, {
      _tabLeaveConfirm: true,
      record: record,
      preId: 'Home',
      workType : 'approval',
      tooltip: record.procName + '：' + summary
    });
  } else {
    _this.$flexTabs.open(summary, 'Common/Workflow/TaskProcess', {
      record: { ...record, taskId: taskId },
      preId: 'Home',
      workType : 'approval',
      tooltip: record.procName + '：' + summary
    });
  }
}


const doSearch= (params) =>{
  getCommonDataList().then(originRes=>{
    let dataSource = originRes.body.dataList
    state.dataSource = filter(dataSource,params)
    getFlowClassification(originRes.body.dataList).then(res=>{
      state.dataList = res;
  }).catch(e=>{
    _this.$Message.error(e.message||'获取待办数据失败')
  })
  })
}
const changeCheck = (value) =>{
  state.checked = !state.checked 
  _this.$rest.post('/user/behaviors/my/saveBehavior', { value:state.checked?'Y':'N', objectId: 'showFlowGroup', objectType: 'MyFlowConfig' },{},'config');
  //切换之后，重新刷新一下各自列表，确保websocket通知刷新的数据也同步展示
  if(!state.checked){
    _this.instance?.refresh();
  }
  // if(state.checked){
  //   state.loading=true;
  //   _this.searchInstance?.refresh();
  // }else{
  //   _this.instance?.refresh();
  // }
}
const filter = (dataSource,params)=>{
  let filteredDataSource = dataSource.filter(i=>{
    let result = true;
    for (let param in params){
      if(!i.hasOwnProperty(param)){
        result = true;
      }else{
        if(i[param] && !i[param].includes(params[param])){
        result = false
        break;
      }
      }
      
    }

    return result
  })
// console.log(filteredDataSource);
return filteredDataSource
}

const exportFile = ()=> _this.instance.getList().exportExcel(true, '待办清单'+formatDate( new Date(),'yyyyMMdd hhmmss')+'.xlsx')

const render = () => {

    return <>
        <div className='pendingList-fixed'>
            {state.open ?
                <div className='pendingList-fixed-unfold' onMouseleave={handlerMouseout}>
                    <div className='pendingList-fixed-unfold-item' style={{ borderBottom: "1px solid #DCDCDC" }}>
                        <div className='pendingList-fixed-unfold-item-title'>流程分组</div>
                        <div><Switch checkedChildren="是" unCheckedChildren="否" checked={state.checked} onChange={changeCheck} /></div>
                    </div>
                    {/* <div className='pendingList-fixed-unfold-item'>
                        <div className='pendingList-fixed-unfold-item-title' onClick={exportFile} style={{cursor: 'pointer'}}>导出清单</div>
                        <div>
                            <Icon type="gy-export" style={{ color: '#000' }} onClick={exportFile} />
                        </div>
                    </div> */}
                </div> :
                <div className='pendingList-fixed-fold' onMouseover={handlerMouseover}>
                    <div className='pendingList-fixed-fold-bg'>
                        <Icon type={'gy-menu'} class={'pendingList-fixed-fold-bg-icon'} />
                    </div>
                </div>}

        </div>  
        <div style={{display: state.checked ? 'none' : 'block',  height: `${state.height}px`, backgroundColor: '#fff', boxShadow: '0 4px 10px 0 rgba(134, 144, 156, 0.20)',overflowY: 'hidden'}}>
         <PendingListTable ref={instance => _this.instance = instance} height={state.height} {...attrs} calcHeight={props.calcHeight}/>
        </div>
        <div className="pendingList" style={{ height: `${state.height}px`, display: !state.checked ? 'none' : 'block' }}>


                <Spin spinning={state.loading}>
                  <PendingSearch  ref={searchInstance => _this.searchInstance = searchInstance} doSearch = {doSearch} />
                <div className="pendingList-content" style={{maxHeight:state.loading?'100px':'unset'}}>
                    {state.dataList.map(data => {
                        return <TableComp
                            dataSource={data.dataSource}
                            columns={data.column}
                            legend={data.flowClassification.flowClassificationName}
                            key={data.flowClassification.flowClassificationCode}
                        />
                    })}
                </div>
            </Spin>
        </div>
    </>
}

defineExpose({
  refresh
})
</script>
<style scoped lang="less">
@import url('./style/index.less');
</style>