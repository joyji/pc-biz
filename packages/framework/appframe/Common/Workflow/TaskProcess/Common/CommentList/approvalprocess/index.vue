<template>
  <component :is='render'></component>
</template>
<script setup lang='jsx'>
import { I18N } from '@amix/tools'
import DownloadCommentFile from '../DownloadCommentFile'

import dayjs from 'dayjs'
import {onUnmounted} from "vue";

let _this  = getCurrentInstance().proxy;
let insThis = {}
let currentLanguage = I18N.lang
const approvalId = Math.uuid()
const { _prefix, commentUploadFile, baseUrl } = inject('GLOBAL_CONFIG', {})
const props = defineProps({
  header: String,
  params: String
})

const state = reactive({
  dataSource: [],
  abolishReason:[],
  actionDict:[],
  backReasonTypeDict:[],
  ready:false
})

watch(
  () => props.params,
  (newParams, oldParams) => {
    if (newParams && newParams !== oldParams) {
      Promise.all([
        _this.$rest.get(`/workflow/query/procInstComments/${newParams}`,undefined,undefined,'workflow'),
        _this.$rest.get('/dict/getDictByCode/WorkflowTaskStatus',undefined,undefined,'config'),
        _this.$rest.get('/dict/getDictByCode/AbolishReason',undefined,undefined,'config'),
        _this.$rest.get('/dict/getDictByCode/wkflAction',undefined,undefined,'config'),
        _this.$rest.get('/dict/getDictByCode/ProjectBackModify',undefined,undefined,'config')
      ]).then((data) => {
        let res = [data[0].data,data[1].data]
        state.dataSource = replaceDict(res)
        state.abolishReason = data[2].data.items
        state.actionDict = data[3].data.items
        state.backReasonTypeDict = data[4].data.items
        state.ready=true
        state.dataSource.sort((a,b)=>dayjs(b.createdTime)-dayjs(a.createdTime));
      }).catch(e=>{
        state.ready=true

      })
    }
  }
)

onMounted(() => { 
  //初始化【查看各级意见】数据集合
  if (props.params) {
    Promise.all([
      _this.$rest.get(`/workflow/query/procInstComments/${props.params}`,undefined,undefined,'workflow'),
      _this.$rest.get('/dict/getDictByCode/WorkflowTaskStatus',undefined,undefined,'config'),
      _this.$rest.get('/dict/getDictByCode/AbolishReason',undefined,undefined,'config'),
      _this.$rest.get('/dict/getDictByCode/wkflAction',undefined,undefined,'config'),
      _this.$rest.get('/dict/getDictByCode/ProjectBackModify',undefined,undefined,'config')
    ]).then((data) => {
      console.log(data, 89);
      let res = [data[0].data,data[1].data]
      state.dataSource = replaceDict(res)
      state.dataSource.sort((a,b)=>dayjs(b.createdTime)-dayjs(a.createdTime));
      console.log('dataSource:',state.dataSource)
      state.abolishReason = data[2].data.items
      state.actionDict = data[3].data.items
      state.backReasonTypeDict = data[4].data.items
      state.ready=true
    }).catch(e=>{
        state.ready=true
      })
  }
})

onUnmounted(()=> {
  Object.keys(state).map(key => {
    state[key] = null
  })
  Object.keys(insThis).map(key => {
    insThis[key] = null
  })
  currentLanguage = null
})

const replaceDict = (value) => {
  const approvalObj = value[0].taskStage || {}
  const reverseKeys = Object.keys(approvalObj).reverse()
  
  const preResult = reverseKeys.map((itemObj) => {
  // const preResult = reverseKeys.filter(sorted =>approvalObj[sorted]&& approvalObj[sorted].length > 0).map((itemObj) => {
    const message = JSON.parse(itemObj)
    let divideGroup =[];
    //没有处理人的情况【当前处理节点或中止节点，无人处理或者无须处理】
    if(!approvalObj[itemObj] || approvalObj[itemObj].length==0){
      let item={
        action:'',
        userName:  message.owner,
        type: "",//
        commentId:"",
        content:'',
        createdTime:'',
        assignee: message.owner, 
        arrivalTime:message.arrivalTime,
        finishTime:message.finishTime || '',
        finishTypeDesc:message.finishType?'已处理' :(message.viewBy?'已查看': '未处理'),// finishType 有值的时候就显示 已处理
        authUser:message.authUser,
        authUserName:message.authUserName,
        taskId:message.taskId
      }
      divideGroup.push(item);
    }
    else{//有处理人的情况 
      divideGroup =approvalObj[itemObj] && approvalObj[itemObj].map((items, index) => {
        const temp = approvalObj[itemObj]
        if (items.type) {
          const dictValue = value[1].items.filter((filItem) => filItem.code === items.type)
          if (currentLanguage === 'en' && dictValue[0] != null) {
            dictValue[0].name = dictValue[0].code
          }
          let result= {
            ...items,
            typeDesc: dictValue[0] && dictValue[0].name,
            assignee:items.type === 'deliverTo' ?
                (temp?.[index + 1]?.userName ||  message.owner)
                :
                ( message.owner || temp?.[index + 1]?.userName) ,//多次转他人处理，被转人取值错误 #I1LTC
            arrivalTime:message.arrivalTime,
            finishTime:message.finishTime || '',
            finishTypeDesc:message.finishType?'已处理' :'未处理',// finishType 有值的时候就显示 已处理
            authUser:message.authUser,
            authUserName:message.authUserName,
            taskId:message.taskId

          }
          // console.log('result:',JSON.stringify(result))
          return result;
        }
        return { ...items, assignee: message.owner, 
            arrivalTime:message.arrivalTime,finishTime:message.finishTime || '',
          finishTypeDesc:message.finishType?'已处理' :'未处理',// finishType 有值的时候就显示 已处理
          authUser:message.authUser,
          authUserName:message.authUserName,
          taskId:message.taskId
          }
      })
    }
    
    return {
      groups: divideGroup,
      title: message.taskName || '',
      createdTime: message.createdTime || '',
      fileId: message.fileId,
      authUser:message.authUser,
      authUserName:message.authUserName
    }
    
  })
  return preResult.map(items => {
    return {
      ...items,
      groups: items.groups && sortData(items.groups)
    }
  })
}

const sortData = (values) => {
  if (values.length > 1) {
    return values.sort((a, b) => new Date(a.createdTime) - new Date(b.createdTime))
  }
  return values
}

//转换审批结论
const getActionDesc=({action,type})=>{
  if(type==='abolished'&&action&&action.split(',').length>0){
    return genAction(action)
  }
  let results=state.actionDict.filter(it=>it.code==action);
  return results?.length>0?results[0].name:'-'
}
//审批意见
const getContent = ({backReasonType,content})=>{
  if(backReasonType){
    return <><span>退回后修改内容：</span>{state.backReasonTypeDict.find(i=>i.code===backReasonType)?.['name']}&nbsp;<span>审批意见：{content}</span></>
  }
  return content

}

//时间处理时长
const calcTimeDiff = (dateStr1,dateStr2) => {

  if(!dateStr1 || !dateStr2) return '-';

  const date1=dayjs(dateStr1);
  const date2=dayjs(dateStr2);

  //计算时间差（以毫秒为单位）
  const diffInMS=date1.diff(date2);
  //转换为总分钟
  const totalMinutes=Math.abs(Math.floor( diffInMS / 1000 /60));

  const days=Math.floor(totalMinutes/1440)
  const hours=Math.floor((totalMinutes % 1440)/60);
  const minutes=totalMinutes % 60;

  const daysStr=days?`${days}天`:'';
  const hoursStr=hours?`${hours}小时`:'';

  return `${daysStr}${hoursStr}${minutes}分钟`;
}

const openSnapShot = (record)=>{

  //如果存在流程快照的tab，就先关闭。
  let __id=null;
  let allTabs=_this.$flexTabs.getTabs().filter(it=>it.name=='流程快照');
  if(allTabs && allTabs.length>0){
      __id=allTabs[0].__id;
  }
  __id &&  _this.$flexTabs.closeTab(__id);


  _this.$flexTabs.open('流程快照','Common/Workflow/WorkflowTaskProcessor/SnapShotProcessor',{
    taskId:record.taskId,
  })
}
const structData = (value) => {
  const deliverToArr = []
  let transUser
  value.map((item, index) => {
    transUser = item.assignee
    if (item.type === 'deliverTo') {
      if (value.length > index + 1) {
        deliverToArr.push({
          ...item,
          deliverToUser: item.assignee || null,
          takeAdvice: []
        })
      } else {
        deliverToArr.push({
          ...item,
          deliverToUser: item.assignee || null
        })
      }
    }
    if (item.type && item.type !== 'deliverTo') {
      if (value.length > index + 1) {
        deliverToArr.push({
          ...item,
          takeAdvice: []
        })
      } else {
        deliverToArr.push(item)
      }
    }
    if (item.type === null) {
      if (deliverToArr.length > 0) {
        const lastItem = deliverToArr.slice(-1)[0]
        if (lastItem.takeAdvice) {
          const newItem = lastItem.takeAdvice.push(item)
          deliverToArr.splice(deliverToArr.length - 1, 1, lastItem)
        } else {
          deliverToArr.push(item)
        }
      } else {
        deliverToArr.push(item)
      }
    }
  })
  return deliverToArr
}
const genAction = (action) =>{
  return action.split(',').map(i=>state.abolishReason.find(item=>item.code===i)['name']).join(',')
}
//转他人处理，有回复信息的内容
const renderTakeAdvice = (prefix, value) => {
  return value.reverse().map((item, index) => {
    return (
      <div
        key={index}
        class={`${prefix}-approval-container-box-body-right-head-advice`}
      >
        <Divider
          class={`${prefix}-approval-container-box-body-right-head-advice-line`}
          dashed
        />
        <div
          class={`${prefix}-approval-container-box-body-right-head-advice-title`}
        >
          <span>{item.solicitorSummary}</span>
          <span>{item.createdTime}</span>
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-advice-note`}
        >
          {item.solicitComment}
        </div>
        <div
          class={`${prefix}-approval-container-box-body-right-head-advice-reply`}
        >
          <div
            class={`${prefix}-approval-container-box-body-right-head-advice-reply-title`}
          >
              <span>
                {item.userName} {langData.base.src.components.feedbackOpinion}
              </span>
            <span>{item.updatedTime}</span>
          </div>
          <div
            class={`${prefix}-approval-container-box-body-right-head-advice-reply-result ${prefix}-font-${
              item.solicitReply ? '' : 'null'
            }`}
          >
            {item.solicitReply
              ? item.solicitReply
              : item.userName + langData.base.src.components.hasYetToReply}
          </div>
        </div>
      </div>
    )
  })
}
const flexStyleObj={alignItems:'center',justifyContent:'space-between'};
const paddingStyleObj={padding:'0 5px'};
const renderContent = (prefix, value, index, flag) => {
  //转他人处理
  if (value.type === 'deliverTo') {   
    return (
      <><div key={index} class='node'>
        <div>
            <span class={`${prefix}-approval-box-rightBox-body-title`}>
              {value.userName}<span style={paddingStyleObj}>转</span>{value.assignee}               
            </span>
          <span class={`${prefix}-approval-box-rightBox-body-tip ${value.type.toString()}`}>
              {value.typeDesc}
          </span>
          <span class={`${prefix}-approval-box-rightBox-body-time`} >
            开始时间：{fmtDate(value.arrivalTime)}
              <span style={paddingStyleObj}></span>结束时间：{fmtDate(value.finishTime)}<span style={{width:value.finishTime?'0px':'138px'}}></span>
              <Icon type="Icon-Form-TimePicker-Hover" style={{fontSize: '20px',color:'rgba(0, 0, 0, 0.4)',cursor: 'default',marginLeft:'81px'}} ></Icon>
              <span style={{width:'180px'}}>耗时：{calcTimeDiff(value.finishTime,value.arrivalTime)}<span style={{width:calcTimeDiff(value.finishTime,value.arrivalTime)!=='-'?'0px':'37px',display:'inline-block'}}></span></span>
          </span>
        </div>
        <div class={`${prefix}-approval-box-rightBox-body-content`}>
          <div>
          <span class='txt'>处理状态：<span class='val'>{value.finishTypeDesc}</span></span>
          <span class='txt'>审批结论：<span class='val'>{getActionDesc(value )|| '-'}</span></span>
          </div>
           <div style={{width:'100%'}}><div class={`${prefix}-approval-box-rightBox-body-content-message`}><div>处理意见：</div><div class='val'> {getContent({backReasonType:value.backReasonType,content:value.content})}</div></div> 
         </div>
        </div>
        {!value.takeAdvice
          ? ''
          : renderTakeAdvice(prefix, value.takeAdvice)}
      </div>
       {flag && (
            <Divider
              style={{ margin: '0px 0px 18px 0px', borderColor: '#ccc' }}
              dashed
            />
          )}</>
    )
  } else if (value.type === 'notify') {
    let updatedTime = value.solicitReply?value.updatedTime:null
    return (
      <>
        <div key={index} class='node'>
          <div >
              <span class={`${prefix}-approval-box-rightBox-body-title`}>
                {value.userName}
              </span>
            <span class={`${prefix}-approval-box-rightBox-body-tip  ${value.type.toString()}`}>{'传阅'}</span>
            <span class={`${prefix}-approval-box-rightBox-body-time`}>
              开始时间：{fmtDate(value.createdTime)}
                <span style={{padding:'0 5px'}}></span>结束时间：{fmtDate(updatedTime)}<span style={{width:updatedTime?'0px':'131px'}}></span>
              <Icon type="Icon-Form-TimePicker-Hover" style={{fontSize: '20px',color:'rgba(0, 0, 0, 0.4)',cursor: 'default',marginLeft:'81px'}} ></Icon>
              <span style={{width:'180px'}}>耗时：{calcTimeDiff(updatedTime,value.createdTime)}<span style={{width:calcTimeDiff(updatedTime,value.createdTime)!=='-'?'0px':'37px',display:'inline-block'}}></span></span>
              </span>
          </div>
          <div className={`${prefix}-approval-box-rightBox-body-content`}>
            {/* 传阅事项，展示处理状态（未处理，已查看，没有已处理）；没有审批结论、处理意见。 */}
            <span class='txt'>处理状态：<span class='val'>{value.solicitReply ? '已处理' : '未处理'}</span></span>
            {value.solicitReply&&<div style={{width: '100%'}}>
              <div className={`${prefix}-approval-box-rightBox-body-content-message`}>
                <div>处理意见：</div>
                <div className='val'> {value.solicitReply}</div>
              </div>
            </div>}
          </div>
        </div>
        {flag && <Divider
            style={{margin: '0px 0px 18px 0px', borderColor: '#ccc'}}
            dashed
        />}
      </>
    )
  } else if (value.type === 'takeAdvice') {//征求意见
    return (
        <>
          <div key={index} class='node'>
          <div>
              <span class={`${prefix}-approval-box-rightBox-body-title`}>
                {value.solicitorSummary.slice(0, -5)}
              </span>
            <span class={`${prefix}-approval-box-rightBox-body-tip  ${value.type.toString()}`}>{value.solicitorSummary.slice(-4)}</span>
            <span class={`${prefix}-approval-box-rightBox-body-time`}style={{marginRight:value.solicitReply?'20px':'427px'}}>
              开始时间：{fmtDate(value.arrivalTime)}
                {value.solicitReply?<><span style={{padding:'0 5px'}}></span>结束时间：{fmtDate(value.updatedTime)}<span style={{width:value.updatedTime?'0px':'138px'}}></span>
              <Icon type="Icon-Form-TimePicker-Hover" style={{fontSize: '20px',color:'rgba(0, 0, 0, 0.4)',cursor: 'default',marginLeft:'81px'}}  ></Icon>
              <span style={{width:'180px'}}>耗时：{calcTimeDiff(value.updatedTime ,value.arrivalTime)}<span style={{width:calcTimeDiff(value.updatedTime,value.arrivalTime)!=='-'?'0px':'37px',display:'inline-block'}}></span>
              </span></>:<div></div>}
              </span>
          </div>
          {
          // <div class={`${prefix}-approval-box-rightBox-body-content`}>
          //   {value.solicitComment}
          // </div>
          }
          <div class={`${prefix}-approval-box-rightBox-body-content`}>
            <div><span class='txt'>处理状态：<span class='val'>{value.solicitComment?'已处理':value.finishTypeDesc||'-'}</span></span>
            <span class='txt'>审批结论：<span class='val'>{getActionDesc(value )|| '-'}</span></span></div>
            <div style={{width:'100%'}}><div class={`${prefix}-approval-box-rightBox-body-content-message`}><div>处理意见：</div><div class='val'> {getContent({backReasonType:value.backReasonType,content:value.solicitComment})}</div></div> 
            </div>
         </div>
        </div>
        { //反馈意见 
        }
        {flag && (
            <Divider
              style={{ margin: '0px 0px 18px 0px', borderColor: '#ccc' }}
              dashed
            />
          )}
        <div class='node'>
          <div class={'node'}>
            <span class={`${prefix}-approval-box-rightBox-body-title`}>{value.userName}</span>
            <span
              class={`${prefix}-approval-box-rightBox-body-tip ${value.type.toString()}`}>{langData.base.src.components.feedbackOpinion}
            </span>
          {value.solicitReply&&  <span class={`${prefix}-approval-box-rightBox-body-time`} style={{marginRight:'301px'}}>
              <span style={{padding:'0 5px'}}></span>结束时间：{fmtDate(value.updatedTime)}<span style={{width:value.updatedTime?'0px':'138px'}}></span>
            </span>}
            <span style={{ paddingLeft: '5px', color: '#288CE2' }}></span>
         
            <span></span>
            <div
              class={`${prefix}-approval-box-rightBox-body-content ${prefix}-approval-box-rightBox-body-content-${value.solicitReply ? '' : 'noreply'}`}>
              <div><span class='txt'>处理状态：<span class='val'>{(value.solicitReply ?'已处理':value.finishTypeDesc)||'-'}</span></span>
              <span class='txt'>审批结论：<span class='val'>{'-'}</span></span></div>
              <div style={{width:'100%'}}> <div class={`${prefix}-approval-box-rightBox-body-content-message`}><div>处理意见：</div><div class='val'>
                  {value.solicitReply ? value.solicitReply : '-'}
              </div></div> </div>
            </div>
         </div>
          {flag && (
            <Divider
              style={{ margin: '0px 0px 18px 0px', borderColor: '#ccc' }}
              dashed
            />
          )}
        </div>
        </>
    )
  } else if (value.type&&(value.action!==undefined||value.action!==null)) {
    return (
      <><div class='node'>
        <div class={flag ? 'node' : ''} key={index}>
         { 
          //0417注掉
          <AutoTooltip title="点击查看流程快照">
            <span className={`${prefix}-approval-box-rightBox-body-title`} onClick={()=>openSnapShot(value)}
              style={{cursor:'pointer',textDecoration:'underline', height: '18px',fontFamily: 'MicrosoftYaHei',color: 'rgba(0, 0, 0, 0.9)',fontWeight: 'bold',lineHeight: '18px',paddingLeft: '18px'}}>
              {value.userName + (value.authUser ? `  [${value.authUserName}委托]` : '')}
            </span>
          </AutoTooltip>
          }
       
       {   
          // <span className={`${prefix}-approval-box-rightBox-body-title`} >
          //   {value.userName + (value.authUser ? `  [${value.authUserName}委托]` : '')}
          // </span>
        }
         { (value.action!==undefined||value.action!==null) && <span class={`${prefix}-approval-box-rightBox-body-tip ${value.type.toString()}`}>
              {value.typeDesc}
            </span>}
          <span class={`${prefix}-approval-box-rightBox-body-time`}>
            开始时间：{fmtDate(value.arrivalTime)}<span style={{padding:'0 5px'}}></span>结束时间：{fmtDate(value.finishTime)}<span style={{width:value.finishTime?'0px':'138px'}}></span>
              <Icon type="Icon-Form-TimePicker-Hover" style={{fontSize: '20px',color:'rgba(0, 0, 0, 0.4)',cursor: 'default',marginLeft:'81px'}}  ></Icon>
              <span style={{width:'180px'}}>耗时：{calcTimeDiff(value.finishTime,value.arrivalTime)}<span style={{width:calcTimeDiff(value.finishTime,value.arrivalTime)!=='-'?'0px':'37px',display:'inline-block'}}></span></span>
          </span>
        </div>
        <div class={`${prefix}-approval-box-rightBox-body-content`}>
          <div><span class='txt'>处理状态：<span class='val'>{value.finishTypeDesc}</span></span>
          <span class='txt'>审批结论：<span class='val'>{getActionDesc( value )|| '-'}</span></span></div>
          <div style={{width:'100%'}}><div class={`${prefix}-approval-box-rightBox-body-content-message`}><div>处理意见：</div><div class='val'> {getContent({backReasonType:value.backReasonType,content:value.content})}</div></div> </div>
        </div>
        {!value.takeAdvice ? '' : renderTakeAdvice(prefix, value.takeAdvice)}
        </div>
         {flag && (
            <Divider
              style={{ margin: '0px 0px 18px 0px', borderColor: '#ccc' }}
              dashed
            />
          )}
          </>
    )
  } else if(!value.type){//type 为空,未处理或无须处理的情况
    return  <div class='node' key={index}>
      <div class={flag ? 'node' : ''}>
          <span class={`${prefix}-approval-box-rightBox-body-title`}>
            {value.userName}
          </span>
        {
          // <span class={`${prefix}-approval-box-rightBox-body-tip ${value.type.toString()}`}>
          //     {value.typeDesc}
          //   </span
        }
        <span class={`${prefix}-approval-box-rightBox-body-time`}>
          开始时间：{fmtDate(value.arrivalTime)}<span
            style={{padding: '0 5px'}}></span>结束时间：{fmtDate(value.finishTime)}<span
            style={{width: value.finishTime ? '0px' : '138px'}}></span>
            <Icon type="Icon-Form-TimePicker-Hover"
                style={{fontSize: '20px',color:'rgba(0, 0, 0, 0.4)',cursor: 'default',marginLeft:'81px'}} ></Icon>
            <span style={{width: '180px'}}>耗时：{calcTimeDiff(value.finishTime, value.arrivalTime)}<span style={{
              width: calcTimeDiff(value.finishTime, value.arrivalTime) !== '-' ? '0px' : '37px',
              display: 'inline-block'
            }}></span></span>
        </span>
      </div>
      <div class={`${prefix}-approval-box-rightBox-body-content`}>
        <div><span class='txt'>处理状态：<span class='val'>{value.finishTypeDesc}</span></span>
          <span class='txt'>审批结论：<span class='val'>{getActionDesc( value )|| '-'}</span></span></div>
          <div style={{width:'100%'}}><div class={`${prefix}-approval-box-rightBox-body-content-message`}><div>处理意见：</div><div class='val'> {getContent({backReasonType:value.backReasonType,content:value.content})}</div></div> </div>
        </div>
      {flag && <Divider
        style={{ margin: '0px 0px 18px 0px', borderColor: '#ccc' }}
        dashed
      />} 
      </div>
  }
 
  
}

const fmtDate=(date)=>{
  if(date){
    return dayjs(date).format("YYYY-MM-DD HH:mm:ss")
  }
  return '';
}

const render = () => {
  const prefix = _prefix
  const downloadUrl = `${baseUrl}/common/FileOperateController/downloadFileByFileId`
  if(!state.ready){
    return null
  }
  return (
      <div class={`${prefix}-approval`}>
        {state.dataSource.map((items, indexArr) => {
          const className =
            state.dataSource.length - 1 === indexArr
              ? `${prefix}-approval-box-leftBox-last`
              : '';
          if (items.fileId) {
            insThis.src = downloadUrl + '/' + items.fileId;
          } else {
            insThis.src =
              'data:image/svg+xml;base64,PD94bWwgdmVyc2lvbj0iMS4wIiBlbmNvZGluZz0iVVRGLTgiPz4KPHN2ZyB3aWR0aD0iMTZweCIgaGVpZ2h0PSIxNnB4IiB2aWV3Qm94PSIwIDAgMTYgMTYiIHZlcnNpb249IjEuMSIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIiB4bWxuczp4bGluaz0iaHR0cDovL3d3dy53My5vcmcvMTk5OS94bGluayI+CiAgICA8IS0tIEdlbmVyYXRvcjogU2tldGNoIDU5ICg4NjEyNykgLSBodHRwczovL3NrZXRjaC5jb20gLS0+CiAgICA8dGl0bGU+UmVjdGFuZ2xlIDIyPC90aXRsZT4KICAgIDxkZXNjPkNyZWF0ZWQgd2l0aCBTa2V0Y2guPC9kZXNjPgogICAgPGcgaWQ9IumCgOivt+mTvuaOpSIgc3Ryb2tlPSJub25lIiBzdHJva2Utd2lkdGg9IjEiIGZpbGw9Im5vbmUiIGZpbGwtcnVsZT0iZXZlbm9kZCI+CiAgICAgICAgPGcgaWQ9Iuafpeeci+aJgOacieWIh+WbvuWkh+S7vSIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoLTc0LjAwMDAwMCwgLTgxMC4wMDAwMDApIj4KICAgICAgICAgICAgPGcgaWQ9Imxhbmh1LWljb24tU2xpY2luZyIgdHJhbnNmb3JtPSJ0cmFuc2xhdGUoNzQuMDAwMDAwLCA4MTAuMDAwMDAwKSI+CiAgICAgICAgICAgICAgICA8ZyBpZD0i57yW57uEIj4KICAgICAgICAgICAgICAgICAgICA8Zz4KICAgICAgICAgICAgICAgICAgICAgICAgPHJlY3QgaWQ9IlJlY3RhbmdsZS0yMiIgeD0iMCIgeT0iMCIgd2lkdGg9IjE2IiBoZWlnaHQ9IjE2Ij48L3JlY3Q+CiAgICAgICAgICAgICAgICAgICAgICAgIDxwYXRoIGQ9Ik0xMS44MTM4NzIyLDQuMTU2NDM1NiBDMTIuMTI0ODQxOSw0LjQ1NTEwOTU1IDEyLjA0NjE1MTMsNC44NzY0NjU5NiAxMS41Nzc4MDAzLDUuNDIwNTA0ODEgTDkuOTU3LDcuMjkyIEw5Ljk2MjA4NTA3LDcuMjk3ODUxOTUgTDkuMzQzODEwNTYsNy45NzcwNTUzMyBMMTAuNTI3NTY0MSw5LjI5OTU1NDIxIEM5LjYyMTAzNTc3LDEwLjE5NDg3OTcgOC42ODM4MDUxMywxMC45MTEwNjc3IDcuNzE1ODcyMTgsMTEuNDQ4MTE3OSBDNi43NDc5MzkyMiwxMS45ODUxNjgyIDUuNTA5MzE1MTYsMTIuMTMwMjU1NyA0LDExLjg4MzM4MDMgTDguODk1LDYuMzQyIEw4Ljg5MjA1ODUsNi4zMzk0OTgxNCBMMTAuNTU2NjExNyw0LjU0MzQ1Nzk0IEMxMS4wODM4MTU2LDMuOTg2NzY5MSAxMS41MDI5MDI0LDMuODU3NzYxNjUgMTEuODEzODcyMiw0LjE1NjQzNTYgWiIgaWQ9IkNvbWJpbmVkLVNoYXBlIiBmaWxsPSIjRkZGRkZGIiB0cmFuc2Zvcm09InRyYW5zbGF0ZSg4LjAwMDAwMCwgOC4wMDAwMDApIHJvdGF0ZSgyLjAwMDAwMCkgdHJhbnNsYXRlKC04LjAwMDAwMCwgLTguMDAwMDAwKSAiPjwvcGF0aD4KICAgICAgICAgICAgICAgICAgICA8L2c+CiAgICAgICAgICAgICAgICA8L2c+CiAgICAgICAgICAgIDwvZz4KICAgICAgICA8L2c+CiAgICA8L2c+Cjwvc3ZnPg==';
          }
          return (
            <div key={indexArr}>
              <div class={`${prefix}-approval-box`}>
                <div
                  class={`${prefix}-approval-box-leftBox ${className}`}
                >
                  <div class={`${prefix}-approval-box-leftBox-profile`}>
                    <img
                      style={{ width: '100%', height: '100%' }}
                      src={insThis.src}
                    />
                  </div>
                </div>
                <div class={`${prefix}-approval-box-rightBox ${indexArr==0?'active':''}`}>
                  <div class={`${prefix}-approval-box-rightBox-header`}>
                    {items.title}
                  </div>
                  <div class={`${prefix}-approval-box-rightBox-body`}>
                    {items.groups && items.groups.map((item, index) =>
                      renderContent(
                        prefix,
                        item,
                        index,
                        index + 1 < items.groups.length
                      )
                    )}
                    {commentUploadFile && items.groups && (
                      <div>
                        <DownloadCommentFile
                          taskId={null}
                          commentId={items.groups[0].commentId}
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
  )
}
</script>

<style lang='less'>
@import "./style/index.less";
</style>
