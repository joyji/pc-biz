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
import {cache, listener} from '@amix/tools'
import {FixedAnchor, TextArea,Button, openModal,Detector,Icon,DataTable} from '@amix/components'
import UnPass from '../../../../public/icon/unpass.svg'
import Warn from '../../../../public/icon/warn.svg'
import CommentForm from '../TaskProcess/Common/Form/CommentForm.vue'
import EmbedBlock from '@/framework/embedblock';
import TaskSelect from './TaskSelect'
import {Tooltip,Tabs} from 'ant-design-vue'

import {nextTick, provide} from 'vue';
import TaskButton from './TaskButton.vue'
const TabPane = Tabs.TabPane;
const { getWFCache, deleteWFCache } = cache
const { addEventListener, removeEventListener } = listener
const { _prefix } = inject('GLOBAL_CONFIG', {})
let _this  = getCurrentInstance().proxy;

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
  }
})
let insThis = {}
const attrs = useAttrs()
const state = reactive({
  spinning: true,
  resourceUrl: props.resourceUrl?props.resourceUrl:`/workflow/resource/taskResource/${insThis.taskId}`,
  summaryUrl: props.summaryUrl?props.summaryUrl:`/workflow/query/workflowTask/${insThis.taskId}`,
  feedbackStatusUrl: `/workflow/task/feedbackStatus?taskId=${insThis.taskId}`,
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
  tips:[]
})
insThis.userId = _this.$cache.getUser().id 

const printCompose = inject('printCompose', {})

provide('navigationType', {
  navigationLeft: props.navigationLeft,
  navigationRight: props.navigationRight
})

const pageStyle = config.surface.defaultOptions.pageStyle
const instanceRef = ref({});
let isReady = ref(false);
insThis.rows = []
insThis.WorkflowId = Math.uuid()
insThis.curWorkKey = ''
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
  insThis.domInst = {}
  insThis.gotIt = []
  insThis.firstDom = null
  insThis.scrollDom = null
  insThis.suffixScroll = Math.uuid()
}

onMounted(() => {
  const id = parseUrl()
  _getTaskResource(id)
  const tab = document.getElementById(id)
  if(!tab){
    return
  }
  insThis.tab = tab
  const fucArray = tab.fucArray || {}
  insThis.scrollHeight = 0
  fucArray[insThis.WorkflowId] = scrollFunc
  tab.fucArray = fucArray
  tab.onscroll = (e) => {
    Object.keys(tab.fucArray).forEach((id, index) => {
      tab.fucArray[id](index, e)
    })
  }
  tab.style.overflow = 'hidden'
})
onBeforeUnmount(() => {
  if (insThis.tab && insThis.tab.fucArray) {
    delete insThis.tab.fucArray[insThis.WorkflowId]
  }
  props.layload && removeEventListener(insThis.scrollDom, 'scroll', insThis.execute, '')
})
// checkHeight = () => {
//   const blockDom = ReactDom.findDOMNode(this.blockInstance);
//   console.log('height:',blockDom.getBoundingClientRect());
// };
const scrollFunc = (index, e) => {
  const workFlowDom = insThis.workFlowInstance.value
  const blockDom = insThis.blockInstance.value
  const rect = workFlowDom.getBoundingClientRect()
  if (rect.top <= 107 + index * 36) {
    if (index !== 0) {
      // blockDom.style.top =  parseFloat(blockDom.style.top.split('px')[0])
      +e.currentTarget.scrollTop - insThis.scrollHeight + 'px'
    } else {
      // blockDom.style.top = e.currentTarget.scrollTop + 'px';
    }
  } else {
    // blockDom.style.top = 0 + 'px';
  }
  insThis.scrollHeight = e.currentTarget.scrollTop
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
  insThis.page_id = param.__id
  return param.__id
}
const _getTaskResource = () => {
  console.log(props);
  let procDefKey = props.param.record.procDefKey;
  let processor = WorkflowProcessorConfig.find(item=>item.key===procDefKey)?.['processor'];
	let contextPath =''
	if(processor){
	  contextPath = processor.split('/')[0]
	}
  // 获取流程资源
  state.feedbackStatusUrl && _this.$rest.get(state.feedbackStatusUrl,undefined,undefined,'workflow').then(res => {
    if(res.code=='00000000'){
      state.showButtons = res.data
    }
  })
  Promise.all([
    _this.$rest.get(state.resourceUrl,undefined,undefined,'workflow'),
    _this.$rest.get(state.summaryUrl,undefined,undefined,'workflow'),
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

    setWorkKey(state.desc)
    if(!res[1].finishType&&props.showSignComment){
      state.anchorList=[
        {
          id:'signComment',
          name:res[3]?'请示正文':'签署意见',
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
      for (const curD in insThis.domInst) {
        const curV = insThis.domInst[curD]
        curV.current.getBoundingClientRect().top < 750 && insThis.gotIt.push(curD)
        if (!insThis.firstDom) {
          insThis.firstDom = { dom: curV.current, pre: 0 }
        }

      }
      insThis.scrollDom = document.querySelector(`.ro-workflow-proc-collapse${insThis.suffixScroll}`)
      addEventListener(insThis.scrollDom, 'scroll', insThis.execute, '')
      state.fieldSets = _fields.map((item, index) => ({
        ...item,
        layload: (insThis.gotIt.includes(item.id) || index < 2) ? 'N' : 'Y'
      }))
    }
    _this.$renderAnchor('workflow', undefined, undefined, undefined, 'left', undefined, undefined,`#${insThis.page_id}-ro-workflow-tabs-pane-${state.fieldSets[0].id}`)
  }).catch(e => {
    _this.$Modal.error({
      title: langData.base.appframe.common.getProcessDataFailed,
      content: e.message
    })
  })
}
const execute = () => {
  if (insThis.firstDom.pre - insThis.firstDom.dom.getBoundingClientRect().top > 500) {
    insThis.firstDom.pre = insThis.firstDom.dom.getBoundingClientRect().top
    if (insThis.gotIt.length < insThis.state.fieldSets.length) {
      state.fieldSets = state.fieldSets.map((item, index) => {
        index + 1 > insThis.gotIt.length && insThis.gotIt.push(item.id)
        return {...item, layload: 'N'}
      })
    }
  }
}
const setWorkKey = (desc) => {
  for (const _cur of WorkflowProcessorConfig) {
    if (_cur.key === desc.workflowProc.procDefKey) {
      insThis.curWorkKey = _cur.snapshot || false
      break
    }
  }
}
const getExpendKeys = (value = []) => {
  return value.map(item => item.isExpanded === 'Y' && item.id).filter(pre => pre)
}
const _linkClick = (link) => {
  const pageParam = JSON.parse(state.desc.workflowProc.pageParam)
  const _tempParams = {...state.param, __id: insThis.page_id}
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
//触发按钮之前先签署意见
//conclusionVisible判断是否有审批结论
const beforeClick = (data,btn) =>{  
  insThis.signCommentModal = _this.$openModal(
  h(CommentForm,{conclusionVisible:!state.isFirstTask,comment:state.comment,disabled:data.name==='批准',commentLabel:state.isFirstTask?'请示正文':'审批意见'})  
  , {
    title: data.name,
    width:'600px',
    defaultButton: true,
    onOk:async(modal, component)=> {
      let commitInfo = await component.onSubmit()
      let {conclusion,comment} = commitInfo;
      state.comment = comment;
      click(data,btn,conclusion)
      modal.close()
    }
  })
}
let click=(data,btn,conclusion)=>{
  const printId = `print-${insThis.WorkflowId}`
  props.buttonClick && props.buttonClick(data, {
    ...state.param,
    workflowTask: {
      ...state.desc,
      workflowProc: {
        ...state.desc.workflowProc,
        pageParam: JSON.parse(state.desc.workflowProc.pageParam)
      }
    },
    printId,
    component: insThis.workFlowInstance.value,
    ...JSON.parse((state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'),
    conclusion:conclusion,
  }, btn)
}
const _buttonClick = (data, btn) => {
  click(data,btn)

  // if ((data.name === '提交' || data.name === '批准' || data.name === '驳回' || data.name === '退回') && insThis.curWorkKey) {
  //   // 获取超链接快照信息
  //   const linksData = getSnapLinks()
  //   const submitData = getSnapBlock(state.fieldSets, state.param.record.procInstId, insThis.taskId, linksData)
  //   submitData.pageParam = (state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'
  //   _this.$rest.post('/snapshot/autosave', {...submitData}).catch((err) => {
  //     _this.$Modal.error({
  //       title: 'snapshot error',
  //       content: err
  //     })
  //   })
  // }
  // //作废|退回|批准|转他人处理|征求他人意见|反馈意见|传阅|查看各级意见
  // let btnArray=['TaskResolve.abolish','TaskResolve.reject','TaskResolve.backFront','TaskResolve.takeAdvice','TaskResolve.deliverTo','TaskResolve.feedback','TaskResolve.notify','TaskResolve.lookWorkflow'];
  // let {action} = data
  // if(btnArray.find(btn=>action.includes(btn))||data.name.includes('保存')||data.name.includes('暂存')){
  //   click(data,btn)
  // }else{
  //   beforeClick(data,btn)
  // }
 
}
const _fieldSetReady = (id, instance, domInst) => {
  instanceRef.value[id] = instance
  props.layload && (insThis.domInst[id] = domInst)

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
  insThis.voList = voList
}
const _selectRow = (keys, rows) => {
  const allSelectedRows = insThis.voList && insThis.voList.getAllSelectedRows()
  insThis.rows = (allSelectedRows && allSelectedRows.length > 0) ? allSelectedRows : rows
}
const _taskSelectRow = (rows) => {
  insThis.rows = rows
}
const openSubmitDialog = (data, cb, title, flag) => {
  const selectionType = flag ? data.selectionType || 'single' : data.selectionType || 'multiple'
  insThis.rows = []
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
            cb(modal, insThis.rows, 'ok')
            if (insThis.rows) {
              btn.setDisabled(false)
            }
          },
          defaultButton: true,
          title,
          onCancel: (modal) => cb(modal, insThis.rows, 'cancel')
        })
  } else {
    // 弹出接口请求
    _this.$openModal(<TaskSelect autoConfig={true} onSelectRow={_taskSelectRow} procInstId={data.procInstId}
                                 taskId={data.taskId} rest={_this.$rest} langData={langData}/>, {
      onOk: (modal) => cb(modal, insThis.rows, 'ok'),
      defaultButton: true,
      title,
      onCancel: (modal) => cb(modal, insThis.rows, 'cancel')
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
            <div class="ro-workflow-detector-item-content"><img class="ro-workflow-detector-icon" src={detector.failureProcessMode==='FORBID'?UnPass:Warn}/><div class="ro-workflow-detector-message">{detector.messageResults.map(message=><div class="ro-workflow-detector-message-item">{message}</div>)}</div></div>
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
    insThis.detectorModal = _this.$openModal(
      h(renderTips), {
    hiddenHeader:true,
    getContainer:insThis.workFlowInstance,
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
    insThis.detectorModal.close&&insThis.detectorModal.close()
    close&&close()
  }
}
const cancelDetecotr = (modalRef) => {
  openDetectorAnctor(modalRef)
}
const confirmDetector = (modalRef,cb) => {
  let result = modalRef.getInstance().getResult();
  if(result){
    cb&&cb(modalRef);
  }else{
    openDetectorAnctor(modalRef)
  }
}

const applyBreak = (modalRef) => {

}
const openDetector= (paramsObj,cb) =>{
  let done = false;
   
    // 更新按钮
    const updateBtn = (result) => {
    if (!done) {
      done = true;
      modalRef.btn.setFooterBtn(<div style={{display:'flex',width:'100%',alignItems:'center',justifyContent:'space-between'}}>
        <div style={{fontSize:'16px',color:'rgba(0,0,0,0.9)',fontWeight:'400'}}>探测结果：{result?<span style={{color:'#00B42A'}}>通过</span>:<span style={{color:'#F53F3F'}}>不通过</span>}</div>
        <div>
      <Button key="back"onClick={()=>{cancelDetecotr(modalRef)}}>取消</Button>&nbsp;
      <Button type="primary" onClick={()=>{confirmDetector(modalRef,cb)}}>确定</Button>&nbsp;
      <Button type="primary" onClick={()=>{applyBreak(modalRef)}}>申请突破限制</Button>
    </div>
      </div>)
    }
  }
  const modalRef = openModal(
      <Detector
          callback={(result) => updateBtn(result)}
          detectorButton={true}
          code={paramsObj.code}
          param={paramsObj.params}
          customEvent={paramsObj.customEvent}
          detcFilter={paramsObj.detcFilter}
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
  return instanceRef.value[id]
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
  _this.$renderAnchor('workflow', undefined, undefined, undefined, 'left', undefined, undefined,`${insThis.page_id}-ro-workflow-tabs-pane-${activeKey}`)
}
const openSignComment =(status,close)=>{
  if(status){
    insThis.signCommentModal = _this.$openModal(
      <div >
        <TextArea 
        showCount={true}
        customLength={1000}
        value={state.comment}
        style={{maxHeight:'500px',height:'160px',minHeight:'120px'}}
        onChange={(value)=>{
          state.comment = value
          }}/>
      </div>, {
    title: state.isFirstTask?'请示正文':'审批意见',
    allowDrag:true,
    getContainer:insThis.workFlowInstance,
    startDrag:(ref,{width,height})=>{
      ref.querySelector('textarea').style.height = height-102+'px'
    },
    width:'300px',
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
          insThis.signCommentModal.close&&insThis.signCommentModal.close()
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
    insThis.signCommentModal.close&&insThis.signCommentModal.close()
    

  }
  
}
const saveComment= (comment)=>{
  const params = {
          taskId: insThis.taskId,
          comment: comment||state.comment,
          userId:insThis.userId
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
const render = () => {
  const {isPrint} = printCompose
  let tempButtons = state.showButtons
      ? [
        {
          id: 'WBSaveComment',
          icon: 'Icon-Btn-Edit',
          name: langData.base.appframe.common.feedback,
          action:
              'TaskResolve.feedback(param)'
        },
        {
          id: 'WBViewFlowGraph',
          icon: 'Icon-Btn-Details',
          name: langData.base.appframe.common.checkProcess,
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

  const linkState = state.links.length > 0 ? '' : 'none'
  const btnState = state.buttons.length > 0 ? '' : 'none'
  const titleHeight = _getTitleHeight(linkState, btnState)
  const closeStyle = {border: '1px solid transparent'}
  const openStyle = {
    borderTop: 'transparent solid 1px',
    borderLeft: '#EAEAEA solid 1px',
    borderRight: '#EAEAEA solid 1px',
    borderBottom: '#EAEAEA solid 1px'
  }
  const printId = insThis.WorkflowId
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
  const btnStatus = __readOnly__ || __reading__;
  return (
        <Spin spinning={state.spinning}>
            <div
                class={`${_prefix}-workflow-proc`}
                ref={instance => insThis.workFlowInstance = instance}
            >
                <div class={`${_prefix}-workflow-proc-blocks`}
                    ref={instance => insThis.blockInstance = instance}>
                    <div class={`${_prefix}-workflow-proc-blocks-desc`}>
                        {
                            props.summaryTemplate
                              ? _getSummaryTemplate()
                              : (
                                <div class={`${_prefix}-workflow-proc-blocks-desc-header`} id={headerId}>
                                    <div class={`${_prefix}-workflow-proc-blocks-desc-header-title`}>
                                        {state.desc.workflowProc && state.desc.workflowProc.summary}

                                        <div class={`${_prefix}-workflow-proc-blocks-desc-header-title-value`}>
                                           <span class={`${_prefix}-workflow-proc-blocks-desc-header-title-value-label`}>{langData.base.appframe.common.examineApprovalNo}<span>{state.desc.workflowProc && state.desc.workflowProc.procId}</span></span>
                                        {/* <span class={`${_prefix}-workflow-proc-blocks-desc-header-value-label`}>{langData.base.appframe.common.processInitiator}<span>{state.desc.workflowProc && state.desc.workflowProc.sponsorName}
                                            ({state.desc.workflowProc && state.desc.workflowProc.sponsor})</span></span>
                                        <span class={`${_prefix}-workflow-proc-blocks-desc-header-value-label`}>{langData.base.appframe.common.initTime}<span>{state.desc.workflowProc && state.desc.workflowProc.startTime}</span></span> */}
                                        </div>

                                    </div>
                                   
                                    <div
                                        style={{ display: btnState }}
                                        class={`${_prefix}-workflow-proc-blocks-buttons`}
                                        id={`${insThis.page_id}-${_prefix}-workflow-proc-blocks-buttons`}
                                      >
                                        <span id={`${insThis.page_id}-${_prefix}-workflow-proc-blocks-buttons-stage`}></span>
                                       
                                        {
                                        
                                          tempButtons.sort((a, b) => b.sortCode-a.sortCode).map((but) => {
                                            return (
                                              <TaskButton 
                                              disabled={(but.id !== 'WBViewFlowGraph') && (props.reading || props.readOnly)}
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
                  class={`${_prefix}-workflow-proc-collapse${insThis.suffixScroll || ''}`}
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
                    <Tabs onChange={tabsChange} tabBarStyle={{position:'absolute',width:'100%',background:'#FFFFFF',zIndex:1}} style={{height:'100%'}}>
                        {
                            state.fieldSets.sort((a, b) => a.sortCode - b.sortCode).map(fieldSet => {
                              return (
                                <TabPane key={fieldSet.id} tab={fieldSet.name} forceRender={false} class={'ro-workflow-tabs-pane'}>
                                  <div id={`${insThis.page_id}-ro-workflow-tabs-pane-${fieldSet.id}`}>
                                        <EmbedBlock
                                            {...props}
                                            {...attrs}
                                            layload={fieldSet.layload}
                                            readOnly={fieldSet.right === 'Readonly' || props.reading}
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
                                            url={fieldSet.action}
                                            param={{
                                              ...state.param,
                                              resourceId: fieldSet.id,
                                              ...JSON.parse((state.desc.workflowProc && state.desc.workflowProc.pageParam) || '{}'),
                                              workflowTask: state.desc,
                                              readOnly:fieldSet.right === 'Readonly' || props.reading,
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
