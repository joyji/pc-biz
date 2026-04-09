<!--
 * @Author: rhuang
 * @Date: 2022-04-07 15:35:52
 * @LastEditTime: 2023-12-08 10:28:47
 * @LastEditors: swei1 swei1@amarsoft.com
 * @Description: defaultProcessor
-->
<template>
  <component :is='render'></component>
</template>
<script lang="jsx" setup>
import config from '@/lib/config'
import WorkflowProcessorConfig from '../Processor.json'
import {cache, eventBus, listener} from '@amix/tools'
import {FixedAnchor, TextArea,Button, openModal,Detector,Icon,DataTable,BreakLimits} from '@amix/components'
import UnPass from '../../../../public/icon/unpass.svg'
import Warn from '../../../../public/icon/warn.svg'
import CommentForm from '../TaskProcess/Common/Form/CommentForm.vue'
import EmbedBlock from '@/framework/embedblock';
import TaskSelect from './TaskSelect'
import {Tooltip, Tabs, message} from 'ant-design-vue'

import {nextTick, provide} from 'vue';
import TaskButton from './TaskButton.vue'
import * as rest from "@amix/components/src/rest";
const TabPane = Tabs.TabPane;
const { getWFCache, deleteWFCache } = cache
const { addEventListener, removeEventListener } = listener
const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this = getCurrentInstance().proxy;
let processorThis = {}
const props = defineProps({
  navigationLeft: {
    type: Boolean,
    default: true
  },
  navigationRight: Boolean,
  layload: Boolean,
  resourceUrl: String,
  summaryUrl: String,
  feedbackStatusUrl: String,
  param: Object,
  showButtons: Boolean,
  ready: Function,
  linkClick: Function,
  reading: Boolean,
  getPageIds: Function,
  buttonClick: Function,
  summaryTemplate: Function || Object,
  readOnly: Boolean,
  offsetTop: Number,
  offsetLeft: Number,
  histTaskResourceMode: Boolean,
  showSignComment:{
    type:Boolean,
    default:true,
  },
  showReqNo:{
    type:Boolean,
    default:true,
  },
  forceRenderTabs:{
    type:Array,
    default:[]
  },
  isHistTaskPage:{
    type:Boolean,
    default:false
  },
  beforeSubmit:{
    type:Function
  }
})
processorThis.taskId = props.param.record.taskId|| props.param.record.objectNo

const attrs = useAttrs()
const state = reactive({
  spinning: true,
  resourceUrl: props.resourceUrl?props.resourceUrl:`/workflow/resource/taskResource/${processorThis.taskId}`,
  summaryUrl: `/workflow/query/workflowTaskAndView/${processorThis.taskId}`,
  feedbackStatusUrl: `/workflow/task/feedbackStatus?taskId=${processorThis.taskId}`,
  param: props.param,
  buttons: [],
  links: [],
  fieldSets: [],
  desc: {},
  showButtons: props.showButtons,
  expend: [],
  anchorList:[],
  comment:'',
  isFirstTask:true,
  unPassDetector:[],
  tips:[],
  readOnly:false,
  ready:false,
})
processorThis.userId = _this.$cache.getUser().id 

const printCompose = inject('printCompose', {})

provide('navigationType', {
  navigationLeft: props.navigationLeft,
  navigationRight: props.navigationRight
})

const pageStyle = config.surface.defaultOptions.pageStyle
let instanceRef = ref({});
let workFlowInstance = ref('')
let blockInstance = ref('')
let isReady = ref(false);
processorThis.rows = []
processorThis.WorkflowId = Math.uuid()
processorThis.curWorkKey = ''
props.layload && initPara()


// watch(()=>props,(newProps,oldProps)=>{
//     if(newProps.resourceUrl!==oldProps.resourceUrl){
//         state.resourceUrl = newProps.resourceUrl
//     }
//     if(newProps.summaryUrl!==oldProps.summaryUrl){
//         state.summaryUrl = newProps.resourceUrl
//     }
//     if(newProps.feedbackStatusUrl!==oldProps.feedbackStatusUrl){
//         state.feedbackStatusUrl = newProps.feedbackStatusUrl
//     }

// },{deep:true})
const initPara = () => {
  processorThis.domInst = {}
  processorThis.gotIt = []
  processorThis.firstDom = null
  processorThis.scrollDom = null
  processorThis.suffixScroll = Math.uuid()
}

onMounted(() => {
  const id = parseUrl()
  _getTaskResource(id)
  const tab = document.getElementById(id)
  if(!tab){
    eventBus.on('ready',handleReady)
    return
  }
  processorThis.tab = tab
  const fucArray = tab.fucArray || {}
  processorThis.scrollHeight = 0
  fucArray[processorThis.WorkflowId] = scrollFunc
  tab.fucArray = fucArray
  tab.onscroll = (e) => {
    Object.keys(tab.fucArray).forEach((id, index) => {
      tab.fucArray[id](index, e)
    })
  }
  tab.style.overflow = 'hidden'
  eventBus.on('ready',handleReady)
})
onBeforeUnmount(() => {
  if (processorThis.tab && processorThis.tab.fucArray) {
    delete processorThis.tab.fucArray[processorThis.WorkflowId]
  }
  props.layload && removeEventListener(processorThis.scrollDom, 'scroll', processorThis.execute, '')
  Object.keys(processorThis).map(key => {
    processorThis[key] = null
  })
  processorThis = null
  // Object.keys(state).map(key => {
  //   state[key] = null
  // })
  instanceRef = null;
  eventBus.off('ready', handleReady)
})

const handleReady = () => {
  state.ready = true
}
// checkHeight = () => {
//   const blockDom = ReactDom.findDOMNode(this.blockInstance);
//   console.log('height:',blockDom.getBoundingClientRect());
// };
const scrollFunc = (index, e) => {
  const workFlowDom = workFlowInstance.value
  const blockDom = blockInstance.value
  const rect = workFlowDom?.getBoundingClientRect()
  if (rect && rect.top <= 107 + index * 36) {
    if (index !== 0) {
      // blockDom.style.top =  parseFloat(blockDom.style.top.split('px')[0])
      +e.currentTarget.scrollTop - processorThis.scrollHeight + 'px'
    } else {
      // blockDom.style.top = e.currentTarget.scrollTop + 'px';
    }
  } else {
    // blockDom.style.top = 0 + 'px';
  }
  processorThis.scrollHeight = e.currentTarget.scrollTop
}
const parseUrl = () => {
  const hash = window.location.hash
  let paramStr = ''
  let param = {}
  try {
    paramStr = decodeURIComponent(atob(hash.split('?')[1]))
    param = (paramStr && JSON.parse(paramStr)) || {}
  } catch (e) {
    console.log(langData.base.appframe.common.browserParmException, e)
  }
  processorThis.page_id = param.__id
  return param.__id
}
const _getTaskResource = () => {
  // console.log(props);
  let procDefKey = props.param.record.procDefKey;
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];
	let contextPath =''
	if(processor){
	  contextPath = processor.split('/')[0]
	}
  // 获取流程资源
  state.feedbackStatusUrl && _this.$rest.get(state.feedbackStatusUrl,undefined,undefined,'workflow').then(res => {
    if(res.code=='00000000'){
      state.showButtons = res.data;
      state.readOnly= res.data;//如果是“反馈意见”，页面设置为只读
    }
  }).then(_=>{
    Promise.all([
    _this.$rest.get(state.resourceUrl,undefined,undefined,'workflow'),
    _this.$rest.get(state.summaryUrl,undefined,undefined,'workflow'),
    _this.$rest.get(`/workflow/task/getWorkFlowComment/${processorThis.taskId}/${processorThis.userId}`,undefined,undefined,'workflow'),
    _this.$rest.get(`/workflow/task/isFirstTask/${processorThis.taskId}`,undefined,undefined,'workflow')
    ]).then(data => {
      let res = [];
      data.forEach(item=>{
        if(item.code==='00000000'){
          res.push(item.data)
        }
      })
    const _fields = props.layload ? res[0] && res[0].fieldSet.map((item, inde) => ({
      ...item,
      layload: inde < 2 ? 'N' : 'Y'
    })) : res[0] && res[0].fieldSet
    state.buttons = res[0] && res[0].button
    state.links = res[0] && res[0].link
    state.fieldSets = _fields
    state.desc = res[1]
    state.spinning = false
    state.expend = getExpendKeys(res[0] && res[0].fieldSet);
    state.comment = res[2]?.message
    state.isFirstTask = res[3]
    setWorkKey(state.desc)
    if(!res[1].finishType&&props.showSignComment){
      state.anchorList=[
        {
          id:'signComment',
          name:state.showButtons?'反馈意见':res[3]?'请示正文':'签署意见',
          onClick:openSignComment,
          icon:'gy-opinion',
          style:{
            top:'200px',
            right:'0px',
          }
        }
      ]
    }
    if (props.layload) {
      for (const curD in processorThis.domInst) {
        const curV = processorThis.domInst[curD]
        curV.current.getBoundingClientRect().top < 750 && processorThis.gotIt.push(curD)
        if (!processorThis.firstDom) {
          processorThis.firstDom = { dom: curV.current, pre: 0 }
        }

      }
      processorThis.scrollDom = document.querySelector(`.ro-workflow-proc-collapse${processorThis.suffixScroll}`)
      addEventListener(processorThis.scrollDom, 'scroll', processorThis.execute, '')
      state.fieldSets = _fields.map((item, index) => ({
        ...item,
        layload: (processorThis.gotIt.includes(item.id) || index < 2) ? 'N' : 'Y'
      }))
    }
    //延迟1秒加载流程左侧导航，确保filedSets 加载后再处理导航
    setTimeout(() => {
      processorThis && _this.$renderAnchor('workflow', undefined, undefined, undefined, 'left', undefined, undefined,`ro-workflow-tabs-pane-${state.fieldSets[0].id}-${processorThis.page_id}`)
    }, 1000);
  }).catch(e => {
    _this.$Modal.error({
      title: langData.base.appframe.common.getProcessDataFailed,
      content: e.message
    })
  })
  })
  
}
const execute = () => {
  if (processorThis.firstDom.pre - processorThis.firstDom.dom.getBoundingClientRect().top > 500) {
    processorThis.firstDom.pre = processorThis.firstDom.dom.getBoundingClientRect().top
    if (processorThis.gotIt.length < processorThis.state.fieldSets.length) {
      state.fieldSets = state.fieldSets.map((item, index) => {
        index + 1 > processorThis.gotIt.length && processorThis.gotIt.push(item.id)
        return {...item, layload: 'N'}
      })
    }
  }
}
const setWorkKey = (desc) => {
  for (const _cur of WorkflowProcessorConfig) {
    if (_cur.key === desc.workflowProc.procDefKey) {
      processorThis.curWorkKey =_cur.key; //_cur.snapshot || false
      break
    }
  }
}
const getExpendKeys = (value = []) => {
  return value.map(item => item.isExpanded === 'Y' && item.id).filter(pre => pre)
}
const _linkClick = (link) => {
  const pageParam = JSON.parse(state.desc.workflowProc.pageParam)
  const _tempParams = {...state.param, __id: processorThis.page_id}
  const tempParam = {
    ..._tempParams,
    workflowTask: {
      ...state.desc,
      workflowProc: {
        ...state.desc.workflowProc,
        pageParam: JSON.parse(state.desc.workflowProc.pageParam)
      }
    },
    pageParam: {..._tempParams, ...pageParam, readonly: link.right === 'Readonly' || props.reading},
    readonly: link.right === 'Readonly' || props.reading
  }
  const tempLink = (props.linkClick && props.linkClick(link, tempParam)) || link
  const result = tempLink.action && _this.$flexTabs.open(tempLink.name, tempLink.action,
      {
        ...tempParam.pageParam,
        _tabLeaveConfirm: true,
        dataFactor: getOperType(tempLink.action),
        wfPageId: _tempParams.__id,
        resourceId: tempLink.id
      }
  )
  props.getPageIds && props.getPageIds(result.__id)
}

/**
 * 数据源 a/[operType]/b
 */
const getOperType = (value) => {
  const obj = value.split('/')
  return obj[1]
}

const getSnapBlock = (snapData, procId, taskId, linksData) => {
  const structD = linksData || {}
  for (const _cur of snapData) {
    const fieldInst = getSubRegionComponent(_cur.id)
    if (fieldInst && fieldInst.getSnapshotV) {
      Object.assign(structD, fieldInst.getSnapshotV())
    }
  }
  return {
    procId,
    taskId,
    snapshotMap: structD
  }
}

const getSnapLinks = () => {
  return getWFCache(props.param.__id)
}
/**
 * 保存下一个节点的审批人（单选）
 * @param userId
 */
const saveProjCreditAduit= async(userId) => {
  let {procId}= props.param.record;
  userId = userId || 'NULL';
  rest.get(`/credit/updateProjCreditAduit/${userId}/${procId}`, undefined, undefined, 'pre').then((res) => {
    console.log('updateProjCreditAduit', res)
  }).catch((error) => {
    _this.$Message.error("保存审批人失败："+error.message);
  });
}


/**
 * 触发按钮之前先签署意见，conclusionVisible判断是否有审批结论
 * @param data
 * @param btn
 * @param approverVisible 是否选择审批人（仅项目授信/变更的信审审查节点、非点对点退回）
 */
const beforeClick = async(data,btn,approverVisible=false,approverUserInfo) =>{
  let approverParams={}
  //可选择审批人时，给参数赋值
  if(approverVisible){
    let {objectId,objectType}= props.param.record;
    approverParams["approverVisible"]=true;
    approverParams["objectId"]=objectId;
    approverParams["objectType"]=objectType;
    approverParams["userId"]=approverUserInfo?.userId;
    approverParams["userName"]=approverUserInfo?.userName;
  }
  if(props.beforeSubmit){
    try{
      await props.beforeSubmit({workflowTask: {
          ...state.desc,
          workflowProc: {
            ...state.desc.workflowProc,
            pageParam: JSON.parse(state.desc.workflowProc.pageParam)
          }
        }})
    }catch(e){
      return
    }
  }
  //有否决提交只有同意
  let flag = state.buttons.some(i=>i.id==='WBReject')
  console.log(flag);
  processorThis.signCommentModal = _this.$openModal(
  h(CommentForm,{conclusionVisible:!state.isFirstTask,comment:state.comment,conclusion:flag?'agree':undefined,disabled:flag||(data.name==='批准'),commentLabel:state.isFirstTask?'请示正文':'审批意见',...approverParams})
  , {
    title: data.name,
    width:'600px',
    defaultButton: true,
    onOk:async(modal, component)=> {
      let commitInfo = await component.onSubmit()
      modal.close();//先关闭，避免多次点击后出现多个风险探测弹层
      let {conclusion,comment} = commitInfo;
      if(approverVisible) await saveProjCreditAduit(commitInfo.userId);
      console.log("saveProjCreditAduit____finish");
      state.comment = comment;
      click(data,btn,conclusion)
    }
  })
}
// 定义 loading 元素选择器
const LOADING_SELECTOR = '.ant-spin';

/**
 * 等待所有 loading 消失
 * @param {number} timeout 超时时间（毫秒）
 * @returns {Promise} 成功/超时的 Promise
 */
const waitForAllLoadingEnd = (timeout = 10000) => {
  return new Promise((resolve, reject) => {
    const checkInterval = 1000; // 每 1000ms 检查一次
    let elapsedTime = 0;

    const checkTimer = setInterval(() => {
      // 检查是否超时
      if (elapsedTime >= timeout) {
        console.log('等待超时，仍有加载中的元素')
        clearInterval(checkTimer);
        resolve(true); //超时的时候，不强制终止程序的执行
        // reject(new Error(`等待超时，仍有加载中的元素`));
        return;
      }
      let allLoadingElements=[];
      //汇总当前流程所有tab页中所有的loading元素
      state.fieldSets.map(fieldSet=>{
        let tabContent=workFlowInstance.value.querySelector(`#ro-workflow-tabs-pane-${fieldSet.id}-${processorThis.page_id}`);
        if(tabContent){
          allLoadingElements=allLoadingElements.concat(tabContent.querySelectorAll(LOADING_SELECTOR));
        }    
      })

      //
      if (Array.from(allLoadingElements).every(el=>el?.length==0)) {
        allLoadingElements=[];
        clearInterval(checkTimer);
        resolve(true); // 所有 loading 已消失
      }

      elapsedTime += checkInterval;
    }, checkInterval);
  });
};


let click=async (data,btn,conclusion)=>{
  const printId = `print-${processorThis.WorkflowId}`
  
  props.buttonClick && props.buttonClick(data, {
    ...state.param,
    snapShot:getSnapShot(),
    workflowTask: {
      ...state.desc,
      workflowProc: {
        ...state.desc.workflowProc,
        pageParam: JSON.parse(state.desc.workflowProc.pageParam)
      }
    },
    printId,
    component: workFlowInstance.value,
    ...JSON.parse((state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'),
    conclusion:conclusion,
  }, btn)
}
const handleTypeArr=['传阅','作废','否决','征求他人意见','批准','指定处理人提交','提交','转他人处理','退回','退回上一步','退回修改','驳回'];
const _buttonClick = (data, btn) => {
  // if(!state.ready){
  //   _this.$Message.warn('数据加载中')
  //   return 
  // }
  if (handleTypeArr.includes(data.name)&& processorThis.curWorkKey) {
    validateTaskStatus(async (data, btn) => {
      /**
       * 用户点击提交后，检查用户打开的所有的tab页里面是否有正在loading 的模块：
       * 如果有，最大等待30秒，30秒之后无论是否全部加载完成，都继续走提交流程。
       * 如果所有tab页的数据加载提前完成（比如5秒完成了），那么直接进入流程提交，无需等待30秒
       */
      _this.$openLoading('正在准备快照...',2000);   
      console.log('开始等待...',_this.$dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'));
      await waitForAllLoadingEnd(30000);//30秒等待时间
      // 等待 DOM 最终更新（确保 loading 相关的 DOM 已移除）
      await new Promise(resolve => requestAnimationFrame(resolve));
      console.log('等待结束:',_this.$dayjs(new Date()).format('YYYY-MM-DD HH:mm:ss'));      
      _this.$closeLoading();      

      // 获取超链接快照信息
      rest.post('/workflow/snapshot/save',{
        taskId:processorThis.taskId,
        procId:state.desc?.procId || state.param.record.procInstId,
        summary:state.desc?.workflowProc?.summary||'--',
        snapShot:getSnapShot(),
		  },undefined,'workflow')

      // const linksData = getSnapLinks()
      // const submitData = getSnapBlock(state.fieldSets, state.param.record.procInstId, processorThis.taskId, linksData)
      // submitData.pageParam = (state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'
      // _this.$rest.post('/snapshot/autosave', {...submitData}).catch((err) => {
      //   _this.$Modal.error({
      //     title: 'snapshot error',
      //     content: err
      //   })
      // })
    }, data, btn);
  }
  //作废|退回|批准|转他人处理|征求他人意见|反馈意见|传阅|查看各级意见
  let btnArray=['TaskResolve.backFrontBySteps','TaskResolve.projectBackTrack','TaskResolve.contractBackTrack','TaskResolve.significantEventsBackTrack','TaskResolve.projAbolish','TaskResolve.abolish','TaskResolve.reject','TaskResolve.backFront','TaskResolve.takeAdvice','TaskResolve.deliverTo','TaskResolve.feedback','TaskResolve.notify','TaskResolve.lookWorkflow','TaskResolve.relationFlow','TaskResolve.relationFlowOnMultiple','TaskResolve.viewedNotify','TaskResolve.notifyComment'];
  let {action} = data
  if(action!=='TaskResolve.abolish'&&data.name=='作废'){
    validateTaskStatus(click, data, btn);
    return
  }
  if(btnArray.find(btn=>action.includes(btn))||data.name.includes('保存')||data.name.includes('暂存')||data.name.includes('认领释放')||data.name.includes('退回')||data.name.includes('风险探测')){
    if (data.name.includes('相关流程') || data.name.includes('查看流程') || data.name.includes('已阅') || data.name.includes('填写意见')) {
      click(data, btn);
    } else {
      validateTaskStatus(click, data, btn);
    }
  }else{
    if(btnArray.find(btn=>action.includes(btn))||data.name.includes('提交')){
      validateTaskStatus(()=>{

        let {procDefKey,taskDefKey}= props.param.record;
        if(!_isProjCreditModify2(procDefKey,taskDefKey) && !_isProjCreditModify1(procDefKey,taskDefKey) && !_isProjCreditModify3(procDefKey,taskDefKey)){
          beforeClick(data,btn)
        }
        else{
          _handProjBeforeClick(data,btn)
        }

      }, data, btn);
    } else {
      beforeClick(data,btn)
    }
  }
}
/**
 * 处理项目授信/项目变更提交时逻辑：
 * 如果是项目授信2 且是信审审查节点，非点对点退回的时候，打开选择信审经理提交页面
 * 如果是项目授信1 且是信审审查节点，非点对点退回的时候，且模型结果为否应答为N的时候，打开选择信审经理提交页面
 * @param data
 * @param btn
 */
const _handProjBeforeClick = (data,btn) => {
  let {procDefKey,taskDefKey,taskId,procId,objectId}= props.param.record;

  //如果是项目授信2 且是信审审查节点，非点对点退回的时候，打开选择信审经理提交页面
  if(_isProjCreditModify2(procDefKey,taskDefKey)){
    //非点对点退回,结果不是true的时候。打开选择信审经理提交页面
    rest.get(`/workflow/task/getCreditReview/${taskId}`, undefined, undefined, 'workflow').then((res) => {
      if(res && res.backtrack!==true){
        let {userId,userName}=res;
        if (procDefKey== 'ManageCreditModify2' && !userId) { //如果是项目授信变更2 不存在退回情况
            rest.get(`/credit/getProjCreditReview/${objectId}`, undefined, undefined, 'pre').then((result) => {
              userId = result.userId;
              userName = result.userName;
              beforeClick(data,btn,true,{userId,userName});//打开选择信审经理提交页面
            })
        } else {
          beforeClick(data,btn,true,{userId,userName});//打开选择信审经理提交页面
        }
      } else{
        beforeClick(data,btn);//点对点退回，走通用逻辑。
      }
    }).catch((error) => {
      _this.$Message.error("项目授信2获取审批节点信息失败："+error.message);
    });
  }
  else if(_isProjCreditModify1(procDefKey,taskDefKey)){
    //非点对点退回,结果不是true的时候。打开选择信审经理提交页面
    rest.get(`/workflow/task/getCreditReview/${taskId}`, undefined, undefined, 'workflow').then((res) => {
      if(res && res.backtrack!==true){
        //模型结果为否
        rest.get(`/credit/getModelResultByObjectId/${procId}`, undefined, undefined, 'pre').then((res1)=>{
          if(res1=='N'){
            //打开选择信审经理提交页面
            let {userId,userName}=res;
            if (procDefKey== 'ManageCreditModify1' && !userId) { //如果是项目授信变更2 不存在退回情况
              rest.get(`/credit/getProjCreditReview/${objectId}`, undefined, undefined, 'pre').then((result) => {
                userId = result.userId;
                userName = result.userName;
                beforeClick(data,btn,true,{userId,userName});//打开选择信审经理提交页面
              })
            } else {
              beforeClick(data,btn,true,{userId,userName})
            }
          }
          else{
            beforeClick(data,btn);
          }
        })
      } else{
        beforeClick(data,btn);//点对点退回，走通用逻辑。
      }
    }).catch((error) => {
      _this.$Message.error("项目授信1获取审批节点信息失败："+error.message);
    });

  }else if(_isProjCreditModify3(procDefKey,taskDefKey)){
    //非点对点退回,结果不是true的时候。打开选择信审经理提交页面
    rest.get(`/workflow/task/getCreditReview/${taskId}`, undefined, undefined, 'workflow').then((res) => {
      if(res && res.backtrack!==true){
        //模型结果为否
        rest.get(`/credit/getModelResultByObjectId/${procId}`, undefined, undefined, 'pre').then((res1)=>{
          if(res1=='N'){
            //打开选择信审经理提交页面
            let {userId,userName}=res;
            if (procDefKey== 'ManageCreditModify3' && !userId) { //如果是项目授信变更2 不存在退回情况
              rest.get(`/credit/getProjCreditReview/${objectId}`, undefined, undefined, 'pre').then((result) => {
                userId = result.userId;
                userName = result.userName;
                beforeClick(data,btn,true,{userId,userName});//打开选择信审经理提交页面
              })
            } else {
              beforeClick(data,btn,true,{userId,userName})
            }
          }
          else{
            beforeClick(data,btn);
          }
        })
      } else{
        beforeClick(data,btn);//点对点退回，走通用逻辑。
      }
    }).catch((error) => {
      _this.$Message.error("项目授信3获取审批节点信息失败："+error.message);
    });

  }else{
    beforeClick(data,btn);
  }
}

/**
 * 如果是项目授信3/变更3 ,且是信审审查节点
 * @param procDefKey 流程key
 * @param taskDefKey 节点key
 */
const _isProjCreditModify3 = (procDefKey,taskDefKey) => {
  if( (procDefKey=='manageCreditFlow3' || procDefKey== 'ManageCreditModify3') && (taskDefKey=='ManageCreditModify3007' || taskDefKey=='manageCreditFlow3007') ){
    return true;
  }
  return false;
}

/**
 * 如果是项目授信1/变更1 ,且是信审审查节点
 * @param procDefKey 流程key
 * @param taskDefKey 节点key
 */
const _isProjCreditModify1 = (procDefKey,taskDefKey) => {
  if( (procDefKey=='manageCreditFlow1' || procDefKey== 'ManageCreditModify1') && (taskDefKey=='ManageCreditModify1007' || taskDefKey=='manageCreditFlow1007') ){
    return true;
  }
  return false;
}
/**
 * 如果是项目授信2/变更2 ,且是信审审查节点
 * @param procDefKey 流程key
 * @param taskDefKey 节点key
 */
const _isProjCreditModify2 = (procDefKey,taskDefKey) => {
  if( (procDefKey=='manageCreditFlow2' || procDefKey== 'ManageCreditModify2') && (taskDefKey=='ManageCreditModify2007' || taskDefKey=='manageCreditFlow2007') ){
    return true;
  }
  return false;
}

// 验证流程状态是否可操作
const validateTaskStatus = (callback, data, btn) => {
  _this.$rest.get('/workflow/query/getWorkflowTask/' + processorThis.taskId, {}, null, 'workflow').then((res) => {
    if (res.code === '00000000') {
      // 任务不存在或任务的完成时间不为空则不允许提交
      if (!res.data || res.data.finishTime) {
        _this.$Message.error("该任务已处理或不存在");
        return;
      } else {
        callback(data,btn)
      }
    } else {
      console.log(res)
      _this.$Message.error(res.msg);
    }
    console.log(res.data);
  }).catch(error => {
    console.log(error)
    _this.$Message.error("校验流程状态发生错误");
  })
}

const _fieldSetReady = (id, instance, domInst) => {
  instanceRef.value[id] = instance
  props.layload && (processorThis.domInst[id] = domInst)
  if(props.forceRenderTabs.length>0){
    if((Object.keys(instanceRef.value).length===props.forceRenderTabs.length)&& !isReady.value) {
    isReady.value = true;
    props.ready && props.ready({
        openSubmitDialog,
        openDetector,
        getSubRegionComponent,
        asyncRun,
        updateFieldSets,
        getFieldSets,
        getLinks,
        updateLinks,
        _linkClick: (link) => _linkClick(link),
        getComment:getComment,
        saveComment:saveComment,
        setComment:setComment,
        addTips:addTips,
        setActiveKey:(activeKey)=>state.activeKey = activeKey
      },state.desc)
  }
  }else{
    if((Object.keys(instanceRef.value).length === state.fieldSets.length && !isReady.value)||props.isHistTaskPage) {
    isReady.value = true;
    props.ready && props.ready({
        openSubmitDialog,
        openDetector,
        getSubRegionComponent,
        asyncRun,
        updateFieldSets,
        getFieldSets,
        getLinks,
        updateLinks,
        _linkClick: (link) => _linkClick(link),
        getComment:getComment,
        saveComment:saveComment,
        setComment:setComment,
        addTips:addTips,
      })
  }
  }
 
}
const getComment = ()=>{
  return state.comment
}
const setComment = (comment) =>{
  state.comment = comment
}
const _getSummaryTemplate = () => {
  // function or reactNode
  if (typeof props.summaryTemplate === 'function') {
    return props.summaryTemplate(state.desc)
  }
  return h(props.summaryTemplate, {summary: state.desc})
}
const formReady = (voList) => {
  processorThis.voList = voList
}
const _selectRow = (keys, rows) => {
  const allSelectedRows = processorThis.voList && processorThis.voList.getAllSelectedRows()
  processorThis.rows = (allSelectedRows && allSelectedRows.length > 0) ? allSelectedRows : rows
}
const _taskSelectRow = (rows) => {
  processorThis.rows = rows
}
const openSubmitDialog = (data, cb, title, flag) => {
  const selectionType = flag ? data.selectionType || 'single' : data.selectionType || 'multiple'
  processorThis.rows = []
  // 打开弹出框
  if (data.dataFormId) {
    // 弹出列表
    _this.$openModal(
        <DataTable
            params={data.params}
            selectionType={selectionType}
            dataFormId={data.dataFormId}
            majorKey={data?.majorKey || 'id'}
            formReady={formReady}
            onSelectRow={_selectRow}/>, {
          onOk: (modal, c, btn) => {
            cb(modal, processorThis.rows, 'ok')
            if (processorThis.rows) {
              btn.setDisabled(false)
            }
          },
          defaultButton: true,
          title,
          onCancel: (modal) => cb(modal, processorThis.rows, 'cancel')
        })
  } else {
    // 弹出接口请求
    _this.$openModal(<TaskSelect autoConfig={true} onSelectRow={_taskSelectRow} procInstId={data.procInstId}
                                 taskId={data.taskId} rest={_this.$rest} langData={langData}/>, {
      onOk: (modal) => cb(modal, processorThis.rows, 'ok'),
      defaultButton: true,
      title,
      onCancel: (modal) => cb(modal, processorThis.rows, 'cancel')
    })
  }
}
const renderTips = () =>{
  return (
    <div>
      {state.tips.length>0&&
        <div class='ro-workflow-tips'>

        <div class='ro-workflow-tips-header'><Icon type={'gy-detector-warn'} class='ro-workflow-tips-icon'/>
        <div class='ro-workflow-tips-title'>提示信息</div>
      </div>
    <div class="ro-workflow-tips-list">
      {state.tips.map((tip,index)=>{
        return (
          <>
          <div class="ro-workflow-tips-item">
            <span>{tip}</span>
          </div>
          {index+1!==state.tips.length&&<div class="ro-workflow-tips-divider"></div>}
          </>
        )
      })}
    </div> 
  </div>
      }
      {state.tips.length>0&&state.unPassDetector.length>0&&
      <div class="ro-workflow-tips-divider"></div>
      }
      {state.unPassDetector.length>0&&
        <div class='ro-workflow-tips'>
          <div class='ro-workflow-tips-header'><Icon type={'gy-detector-error'} class='ro-workflow-tips-icon' />
            <div class='ro-workflow-tips-title'>风险探测</div>
          </div>
    <div class="ro-workflow-detector-list">
      {state.unPassDetector.map((detector,index)=>{
        return (
          <div class="ro-workflow-detector-item">
            <div class="ro-workflow-detector-item-content"><img class="ro-workflow-detector-icon" src={detector.failureProcessMode==='FORBID'?UnPass:Warn}/><div class="ro-workflow-detector-message">{detector.messageResults?.map(message=><div class="ro-workflow-detector-message-item">{message}</div>)}</div></div>
            {(index+1)!==state.unPassDetector.length?<div class={'ro-workflow-detector-divider'}/>:null}
          </div>
        )
      })}
    </div> 
  </div>
}
  </div>
  )
}
const openDetectorAnctor = (modalRef) =>{
  let unPassDetector = modalRef.getInstance().getUnPass();
  state.unPassDetector = unPassDetector
  modalRef.close();
  if(!state.anchorList.find(i=>i.id==='tips')){
    state.anchorList.unshift({
          id:'tips',
          name:'提示信息',
          onClick:openTips,
          defaultOpen:true,
          icon:<Icon type={'gy-message-2'} style={{fontSize:'16px',paddingTop:'6px'}}></Icon>,
          activeIcon:<Icon type={'gy-message-2'} style={{fontSize:'16px',paddingTop:'6px',transform:'scaleX(-1)'}}></Icon>,
          open:true,
        })
  }
 
}
const openTips = (status,close) =>{
  if(status){
    processorThis.detectorModal = _this.$openModal(
      h(renderTips), {
    hiddenHeader:true,
    getContainer:workFlowInstance,
    width:'300px',
    mask:false,
    modalStyle:{
      top:'200px',
      position:'absolute',
      right:'50px',
      minWidth:'300px',
      minHeight:'180px',
    },
    defaultButton: false,
    className:'ro-tips-modal ro-modal-wrap-disable',
    footer:null,
    onCancel(a, b) {
      close&&close()
    }
  })}else{
    processorThis.detectorModal.close&&processorThis.detectorModal.close()
    close&&close()
  }
}
const cancelDetecotr = (modalRef,cb,unpassCb) => {
  let result = modalRef.getInstance().getResult();
  if(result){
    modalRef&&modalRef.close()
  }else{
  openDetectorAnctor(modalRef)
      unpassCb&&unpassCb(modalRef)
  }
}
const confirmDetector = (modalRef,cb,unpassCb) => {
  let result = modalRef.getInstance().getResult();
  if(result){
    cb&&cb(modalRef);
  }else{
      unpassCb&&unpassCb(modalRef)
    openDetectorAnctor(modalRef)
  }
}

/**
 * 
 * @param blocks :所有的探测项
 * @param isPrecheck :是否预检，预检时展示所有的探测项，默认值：false 。true：展示所有探测项
 */
const getNewBlocks=(blocks,isPrecheck=false)=>{    
  let showButton=false;
  let notAllowBlocks=[];// 不允许通过的未通过项目
  let newBlocks=[];//保存未通过且允许突破限制项的blocks

  if(isPrecheck){
    return {showButton:showButton,newBlocks:blocks};
  }

  let unPassArr=blocks.filter(it=>!it.licit);//未通过的模块

  //遍历所有未通过的模块，然后过滤出所有不允许突破限制的item 
  unPassArr.forEach((block)=>{
    let newBlock = {...block}
    let newItems=block.items.filter(it=>it.breakLimit!='Y' && it.licit!=true);//不允许突破限制的未通过的item
    if(newItems.length>0){
      newBlock.items=newItems;
      notAllowBlocks.push(newBlock)
    }
  })

  //不允许通过的未通过项目为空时，查找所有 未通过且允许突破限制项的blocks
  if(notAllowBlocks.length==0){
    //遍历所有未通过的模块，然后过滤出所有允许突破限制的item 
    unPassArr.forEach((block)=>{
    let newBlock = {...block}
      let newItems=block.items.filter(it=>it.breakLimit=='Y' && it.licit!=true);//不允许突破限制的未通过的item
      if(newItems.length>0){
        newBlock.items=newItems;
        newBlocks.push(newBlock)
      }
    })
  }

  showButton=notAllowBlocks.length==0;
  
  return {showButton:showButton,newBlocks:newBlocks};
}

const applyBreak = (modalRef,newBlocks,detectorParams,cb) => {


  let params={
    procId:state.desc.workflowProc.procId
  }

  rest.post(`/detector/initBreakInfo`, params, undefined, 'config').then((res) => {
    processorThis.breakLimitsModal= openModal(
        <BreakLimits
            blocks={newBlocks}
            close={()=>processorThis.breakLimitsModal.close(true)}
        />, {
          defaultButton: true,
          width:'1000px',
          title: langData.base.appframe.showCase.breakLimits,
          objectId:res.data,
          procId:state.desc.workflowProc.procId,
          onOk:(modal, component, btn)=>{
            component.saveBreakApply((flag) => {
              if (flag) {
                cb && cb(flag);
                // modal.close()
              } else {
                btn.setLoading(false);
              }
            });
          },
          onCancel: () => {
            rest.post(`/detector/deleteBreakInfo/${res.data}`, undefined, undefined, 'config').then((value) => {
              // cb && cb(null)
            }).catch((error) => {
              _this.$Message.error(error.message);
            });
          }
        }
    );

  }).catch((error) => {
    _this.$Message.error(error.message);
  });


}
const openDetector= (paramsObj,cb,unpassCb) =>{
  if(_this.$cache.getItem('SkipDetectorUsers')&&_this.$cache.getItem('SkipDetectorUsers')?.split(',').length>0&&_this.$cache.getUser().code&&_this.$cache.getItem('SkipDetectorUsers').split(',').includes(_this.$cache.getUser().code)){
    nextTick(()=>{
      cb&&cb()
    })
    return {close:()=>{}};
  }
    console.log('openDetector--------------');
    let done = false;
    // 更新按钮
    const updateBtn = (result,blocks,detectorParams) => {
    if (!done) {
      //isPrecheck：是否预检场景，预检时展示所有探测项，且不展示确定、取消、申请突破限制 按钮
      const {isPrecheck}=detectorParams;
      done = true;
      //风险探测结果为不通过，且不通过项都是允许申请突破限制，就展示 申请突破限制
      let {showButton, newBlocks}=getNewBlocks(blocks,isPrecheck);      
      //探测结果是未通过，且不通过项全部允许通过时 ，则展示 突破按钮
      let showBreakBtn= !result && showButton;
      modalRef.btn.setFooterBtn(<div style={{display:'flex',width:'100%',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{fontSize:'16px',color:'rgba(0,0,0,0.9)',fontWeight:'400'}}>探测结果：{result?<span style={{color:'#00B42A'}}>通过</span>:<span style={{color:'#F53F3F'}}>不通过</span>}</div>
        <div>
          { !isPrecheck ? <><Button key="back" onClick={()=>{cancelDetecotr(modalRef,cb,unpassCb)}}>取消</Button>&nbsp;</> : ""}
          { !isPrecheck ? <><Button type="primary" onClick={()=>{confirmDetector(modalRef,cb,unpassCb)}}>确定</Button>&nbsp;</>:""}
          { !isPrecheck && showBreakBtn? <Button type="primary" onClick={()=>{applyBreak(modalRef,newBlocks,detectorParams,cb)}}>申请突破限制</Button> :null }
    </div>
      </div>)
    }
  }
  const modalRef = openModal(
      <Detector
          callback={(result,blocks,detectorParams) => updateBtn(result,blocks,detectorParams)}
          detectorButton={true}
          code={paramsObj.code}
          param={paramsObj.params}
          customEvent={paramsObj.customEvent}
          detcFilter={paramsObj.detcFilter}
          procId={state.desc.workflowProc.procId}
      />, {
        defaultButton: false,
        // width: "50%",
        width:'1000px',
        title: langData.base.appframe.showCase.riskDetection,
        footer: [
          <Button
              key="detector"
              type="primary"
              disabled={true}
              loading={true}
          >{'检测中'}</Button>
        ]
      }
  );
  return modalRef
}

const getFieldSets = () => {
  return state.fieldSets
}
const updateFieldSets = (fieldSets) => {
  state.fieldSets = fieldSets
}
const getLinks = () => {
  return state.links
}
const updateLinks = (links) => {
  state.links = links
}

const getSubRegionComponent = (id) => {
  return instanceRef&&instanceRef.value&&instanceRef.value[id]
}
const asyncRun = (events = []) => {
  // 顺序执行方法，方法返回的必须是promise
  const asyncRunEvents = async () => {
    for (let i = 0; i < events.length; i++) {
      await events[i]()
    }
  }
  return asyncRunEvents()
}
const _switchPanel = (value) => {
  state.expend = value
}
const _getTitleHeight = (a, b) => {
  if (a && b) {
    return 63
  } else if (!a && b || a && !b) {
    return 110
  } else {
    return 133
  }
}
const tabsChange = (activeKey)=>{
  state.activeKey = activeKey;
  _this.$renderAnchor('workflow', undefined, undefined, undefined, 'left', undefined, undefined,`ro-workflow-tabs-pane-${activeKey}-${processorThis.page_id}`)
}
const openSignComment =(status,close)=>{
  if(status){
    processorThis.signCommentModal = _this.$openModal(
      <div>
        <TextArea 
        showCount={true}
        customLength={2000}
        value={state.comment}
        style={{maxHeight:'500px',height:'160px',minHeight:'120px'}}
        onChange={(value)=>{
          state.comment = value
          }}/>
      </div>, {
    title: state.showButtons?'反馈意见':state.isFirstTask?'请示正文':'审批意见',
    allowDrag:true,
    getContainer:workFlowInstance,
    startDrag:(ref,{width,height})=>{
      ref.querySelector('textarea').style.height = height-102+'px'
    },
    width:'600px',
    mask:false,
    modalStyle:{
      top:'25%',
      position:'absolute',
      right:'50px',
      minWidth:'180px',
      minHeight:'180px',
    },
    defaultButton: false,
    className:'ro-modal-wrap-disable',
    footer:[<Button type={'primary'} onClick={()=>{
      saveComment().then(res => {
          _this.$Message.success('意见保存成功');
          processorThis.signCommentModal.close&&processorThis.signCommentModal.close()
          close&&close()
        }).catch((err) => {
          _this.$Message.error(err.message)
        })
       
      }}>保存意见</Button>],

    onCancel(a, b) {
      close&&close()
    }
  })
  }else{
    processorThis.signCommentModal.close&&processorThis.signCommentModal.close()
    

  }
  
}
const saveComment= (comment)=>{
  const params = {
          taskId: processorThis.taskId,
          comment: comment||state.comment,
          userId:processorThis.userId
        }
    return _this.$rest.post('/workflow/task/saveWorkFlowComment', params,undefined,'workflow')
}

//添加提示
const addTips=(content)=>{
  state.tips = [].concat(content);
  if(!state.anchorList.find(i=>i.id==='tips')){
    state.anchorList.unshift({
          id:'tips',
          name:'提示信息',
          onClick:openTips,
          defaultOpen:true,
          icon:<Icon type={'gy-message-2'} style={{fontSize:'16px',paddingTop:'6px'}}></Icon>,
          activeIcon:<Icon type={'gy-message-2'} style={{fontSize:'16px',paddingTop:'6px',transform:'scaleX(-1)'}}></Icon>,
        })
  }
}
const getSnapShot = ()=>{
 return state.fieldSets.map(fieldSet=>{
    return {
      id:fieldSet.id,
      name:fieldSet.name,
      sortCode:fieldSet.sortCode,
      innerHTML:workFlowInstance.value.querySelector(`#ro-workflow-tabs-pane-${fieldSet.id}-${processorThis.page_id}`)?.innerHTML
    }
  })
}
const render = () => {
  const {isPrint} = printCompose
  let tempButtons = state.showButtons
      ? [
        {
          id: 'WBSaveComment',
          icon: 'Icon-Btn-Edit',
          name: langData.base.appframe.common.feedback,//反馈意见
          action:
              'TaskResolve.feedback(param)'
        },
        {
          id: 'WBViewFlowGraph',
          icon: 'Icon-Btn-Details',
          name: langData.base.appframe.common.checkProcess,//查看流程
          action:
              'TaskResolve.lookWorkflow(param)'
        }
      ]
      : state.buttons

    //调整按钮的sortCode,提交和批准放到最右边
    let specialBtns= tempButtons.filter(it=>it.name=='提交' || it.name=='批准')
    if(specialBtns && specialBtns.length>0){
      let specialBtn=specialBtns[0];
      specialBtn.sortCode='0001';

      tempButtons=tempButtons.filter(it=>it.name!='提交' && it.name!='批准');
      tempButtons.push(specialBtn);
    }
    let saveBtns= tempButtons.filter(it=>it.name=='保存');
    if(saveBtns && saveBtns.length>0){
      let btn=saveBtns[0];
      btn.sortCode='0002';

      tempButtons=tempButtons.filter(it=>it.name!='保存');
      tempButtons.push(btn);
    }

    let tempSaveBtns= tempButtons.filter(it=>it.name=='暂存');
    if(tempSaveBtns && tempSaveBtns.length>0){
      let btn=tempSaveBtns[0];
      btn.sortCode='0003';

      tempButtons=tempButtons.filter(it=>it.name!='暂存');
      tempButtons.push(btn);
    }
    let lookBtns= tempButtons.filter(it=>it.name=='查看流程')
    if(lookBtns && lookBtns.length>0){
      let lookBtn=lookBtns[0];
      lookBtn.sortCode='9998 ';

      tempButtons=tempButtons.filter(it=>it.name!='查看流程');
      tempButtons.push(lookBtn);
    }
    let aboutBtns= tempButtons.filter(it=>it.name=='相关流程')
    if(aboutBtns && aboutBtns.length>0){
      let aboutBtn=aboutBtns[0];
      aboutBtn.sortCode='9999 ';

      tempButtons=tempButtons.filter(it=>it.name!='相关流程');
      tempButtons.push(aboutBtn);
    }

  const linkState = state.links.length > 0 ? '' : 'none'
  const btnState = state.buttons.length > 0 ? '' : 'none'
  /*const titleHeight = _getTitleHeight(linkState, btnState)
  const closeStyle = {border: '1px solid transparent'}
  const openStyle = {
    borderTop: 'transparent solid 1px',
    borderLeft: '#EAEAEA solid 1px',
    borderRight: '#EAEAEA solid 1px',
    borderBottom: '#EAEAEA solid 1px'
  }*/
  const printId = processorThis.WorkflowId
  const headerId = `workflow-container-content-header-${(isPrint ? 'print-' : '') + printId}`
  const bodyId = `workflow-container-content-body-${(isPrint ? 'print-' : '') + printId}`
  /*
      flex.open方法传递的参数在props.param中；
      当前流程向下只有readOnly模式，没有reading模式，或者reading模式在具体得js文件中开发者已自行处理，所以存在既从props也从props.param中取参数的代码；
      现规定："__reading__"和"__readOnly__"直接向下级资源块提供模式。

      __XXX__命名的属性如需更新请联系框架维护者
  */
  const __reading__ = props.reading || state.param?.reading;
  const __readOnly__ = props.readOnly || state.param?.readOnly;
  // const btnStatus = __readOnly__ || __reading__;
  return (
        <Spin spinning={state.spinning}>
            <div
                class={`${_prefix}-workflow-proc`}
                ref={workFlowInstance}
            >
                <div class={`${_prefix}-workflow-proc-blocks`}
                    ref={blockInstance}>
                    <div class={`${_prefix}-workflow-proc-blocks-desc`}>
                        {
                            props.summaryTemplate
                              ? _getSummaryTemplate()
                              : (
                                <div class={`${_prefix}-workflow-proc-blocks-desc-header`} id={headerId}>
                                    <div class={`${_prefix}-workflow-proc-blocks-desc-header-title`}>
                                        {state.desc.workflowProc && state.desc.workflowProc.summary}

                                        {props.showReqNo ? <div class={`${_prefix}-workflow-proc-blocks-desc-header-title-value`}>
                                           <span class={`${_prefix}-workflow-proc-blocks-desc-header-title-value-label`}>{langData.base.appframe.common.examineApprovalNo}<span>{state.desc.workflowProc && state.desc.workflowProc.procId}</span></span>
                                        {/* <span class={`${_prefix}-workflow-proc-blocks-desc-header-value-label`}>{langData.base.appframe.common.processInitiator}<span>{state.desc.workflowProc && state.desc.workflowProc.sponsorName}
                                            ({state.desc.workflowProc && state.desc.workflowProc.sponsor})</span></span>
                                        <span class={`${_prefix}-workflow-proc-blocks-desc-header-value-label`}>{langData.base.appframe.common.initTime}<span>{state.desc.workflowProc && state.desc.workflowProc.startTime}</span></span> */}
                                        </div>: null}

                                    </div>
                                   
                                    <div
                                        style={{ display: btnState }}
                                        class={`${_prefix}-workflow-proc-blocks-buttons`}
                                        id={`${processorThis.page_id}-${_prefix}-workflow-proc-blocks-buttons`}
                                      >
                                        <span id={`${processorThis.page_id}-${_prefix}-workflow-proc-blocks-buttons-stage`}></span>
                                       
                                        {
                                          tempButtons.sort((a, b) => b.sortCode-a.sortCode).map((but) => {
                                            if((but.id !== 'WBViewFlowGraph' && but.name !== '相关流程' && but.id !== 'relationFlow'&&but.id!=='SRViewed'&&but.id!=='SRNotifyComment') && (props.reading || props.readOnly)){
                                              return null
                                            }
                                            return (
                                              <TaskButton 
                                              disabled={!state.ready||(but.id !== 'WBViewFlowGraph'&& but.name !== '相关流程'&& but.id !== 'relationFlow'&&but.id!=='SRViewed'&&but.id!=='SRNotifyComment') && (props.reading || props.readOnly)}
                                              {...but}
                                              onClick={(e, btn) => _buttonClick(but, btn)}
                                              />
                                            )
                                          }
                                          )
                                        }
                                      </div>
                                    </div>
                                  )
                              }
                            </div>

                    <Divider dashed class={`${_prefix}-workflow-proc-blocks-${linkState}divider`} />
                    <div style={{ display: linkState }} class={`${_prefix}-workflow-proc-blocks-links`}>
                        {
                            state.links.sort((a, b) => a.sortCode - b.sortCode).map((link, index) => {
                              let disabled = link.isInstResource !== 'Y'
                              disabled = disabled && (props.reading || props.readOnly)
                              return (
                                    <a
                                        key={link.id}
                                        style={Object.assign({}, link.style, { pointerEvents: disabled ? 'none' : 'auto', cursor: disabled ? 'not-allowed' : 'pointer', color: disabled ? '#d9d9d9' : undefined })}
                                        onClick={() => _linkClick(link)}>
                                        <Icon type={link.icon || ''} />
                                        {link.name}
                                    </a>
                              )
                            })
                        }
                    </div>
                </div>
                <FixedAnchor anchorList={state.anchorList} style={{top:'250px',right:'0px'}}/>
                {/* {
                  state.anchorList.map(item=>{
                    return(
                      <FixedAnchor{...item}/>
                    )
                  })
              } */}
                <div
                  id={bodyId}
                  class={`${_prefix}-workflow-proc-collapse${processorThis.suffixScroll || ''}`}
                  style={{ margin:'0 12px' }}
                >
                    {/* <AnchorCollapse
                        activeKey={state.activeKey}
                        style={{ border: 0 }}
                        isWorkflow={true}
                        fieldSets={state.fieldSets}
                        navigationRight={props.navigationRight}
                        navigationLeft={props.navigationLeft}
                        offsetTop={props.offsetTop}
                        offsetLeft={props.offsetLeft}
                    > */}
                    <Tabs activeKey={state.activeKey} onChange={tabsChange} tabBarStyle={{position:'absolute',width:'100%',background:'#FFFFFF',zIndex:1}} style={{height:'100%'}} animated={false}>
                      {
                        state.fieldSets.sort((a, b) => a.sortCode - b.sortCode).map(fieldSet => {
                          let forceRender = true;
                          if(props.forceRenderTabs.length>0){
                            forceRender = props.forceRenderTabs.includes(fieldSet.id)
                          }
                          if(props.isHistTaskPage) {
                            forceRender = false
                          }
                          return (
                              <TabPane key={fieldSet.id} tab={fieldSet.name} forceRender={forceRender} class={'ro-workflow-tabs-pane'}>
                                <div id={`ro-workflow-tabs-pane-${fieldSet.id}-${processorThis.page_id}`}>
                                  <EmbedBlock
                                      {...props}
                                      {...attrs}
                                      layload={fieldSet.layload}
                                      readOnly={fieldSet.right === 'Readonly' || props.reading || state.readOnly}
                                      __readOnly__={__readOnly__}
                                      __reading__={__reading__}
                                      histTaskResourceMode={props.histTaskResourceMode && fieldSet.isInstResource === 'N'}
                                      icon={fieldSet.icon || ''}
                                      style={fieldSet.style}
                                      header={fieldSet.name}
                                      columns={fieldSet.columns || []}
                                      getSubRegionComponent={getSubRegionComponent}
                                      addTips={addTips}
                                      setComment={setComment}
                                      getComment={getComment}
                                      isHistTaskPage={props.isHistTaskPage}
                                      url={fieldSet.action}
                                      param={{
                                        ...state.param,
                                        resourceId: fieldSet.id,
                                        ...JSON.parse((state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'),
                                        workflowTask: state.desc,
                                        readOnly:fieldSet.right === 'Readonly' || props.reading  || state.readOnly,
                                      }}
                                      ready={(instance, domInst) => _fieldSetReady(fieldSet.id, instance, domInst)}
                                  />
                                </div>
                              </TabPane>
                          )
                        })
                      }
                    </Tabs>

                    {/* </AnchorCollapse> */}
                </div>
            </div>
            <div>
            
          </div>

        </Spin>
  )
}

</script>
<style lang="less">
@import url('./style/default.less');
.ant-tabs-content{
  height: 99%;
}
</style>
