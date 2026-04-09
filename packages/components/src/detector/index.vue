<template>
    <component :is="_renderDetector"/>
</template>
<script setup lang="jsx">
import { get ,post} from '../rest'
import { Spin } from 'ant-design-vue'
import Loading from '../../../framework/public/icon/loading.svg'
import Pass from '../../../framework/public/icon/pass.svg'
import UnPass from '../../../framework/public/icon/unpass.svg'
import Warn from '../../../framework/public/icon/warn.svg'
import Loading2 from './style/loading.gif'
import AllPass from './style/allPass.png'

import { getComponentLangData } from '../../utils/lang';
import * as rest from "../rest";
const { _prefix } = inject('GLOBAL_CONFIG', {})
const COMPONENT_NAME = 'RoDetector'
defineOptions({
  name: COMPONENT_NAME,
})

const props = defineProps({
  //获取组件实例
  detcReady: {
    type:Function
  },
  //回调函数,获取最终结果
  callback: {
    type:Function
  },
  //是否自动检查风险项
  autoStart: {
    type: Boolean,
    default: true
  },
  //请求模板和数据的参数
  param: {
    type:Object
  },
  //请求模板和数据的参数
  code: {
    type:String
  },
  //自定义按钮
  customEvent:{
    type:Array
  },
  //过滤探测器
  detcFilter:{
    type:Function
  },
  //关闭风险探测框(待定)
  onClick: {
    type:Function
  },
  procId:String
})
console.log('props:',props)
const state = reactive({
  blocks: [],
  result: false,
  done: false,
  flag: true,
  breakLimitList:[],
  error:false,
  belongServer:''
})

const { proxy } = getCurrentInstance()
const _this = proxy
let detectorThis = {}
detectorThis.errInfo = []
detectorThis.errItem = []
detectorThis.items = []
//todo 是否允许突破限制
const columns = [
    {
      title:'探测项',
      dataIndex:'itemName',
      key:'itemName',
      width:250,
    },{
      title:'探测结果',
      dataIndex:'itemStatus',
      key:'itemStatus',
      width:100,
      customRender:({text,record,index,column})=>{
        return renderItemStatusIcon(record)
      }
    },{
      title:'是否允许突破限制',
      dataIndex:'breakLimit',
      key:'breakLimit',
      width:150,
      customRender:({text,record,index,column})=>{
        return <div style={{display:'flex',alignItems:'center',width:'100px'}}>{record.breakLimit=='Y'?'是':'否'}</div>
      }
    },{
      title:'说明',
      dataIndex:'messageResults',
      key:'messageResults',
      customRender:({text,record,index,column})=>{
        if(text.length===1&&text[0]===""){
          return <div>{'通过'}</div>
        }
        if(text){
          text = [].concat(text)
          return <div>{text.map(i=><div>{i}</div>)}</div>
        }
        
        return null
      }
    }
  ]

const getBreakLimitList=async()=>{
  let params = {
    objectId:props.param.objectId,
    objectType:props.param.objectType,
  }
  await post(`/detector/getBreakInfo/${props.procId}`, params, undefined, 'config').then((value) => {
    //根据查询结果 存在的itemCode 显示校验通过，
    if(value){
      //已突破限制的数据
      state.breakLimitList= value.data?.breakItemList
    }

  }).catch((error) => {
    _this.$Message.error(error.message);
  });
}
/** 是否展示所有探测项 */
const enableShowAllItems=ref(false);
onMounted(async() => {
    if (!props.param) {
      console.error(getComponentLangData().callParam)
      return
    }
    if (!props.code) {
      console.error(getComponentLangData().callCode)
      return
    }

    detectorThis.detector = {
      start: _detcStart,
      reset: _detcReset,
      getResult: _getResult,
      isDone: _isDone,
      errArr: _errArr,
      // errCode: this._errCode,
      errItem: _errItem,
      forbidItem: _forbidItem,
      requireData: _requireData
    }

    get(`/base/detector/${props.code}`, props.param,{},'config').then((res) => {
      detectorThis.items = res.items
      state.belongServer = res.belongServer
      if(props.detcFilter){
        detectorThis.items = props.detcFilter(detectorThis.items);
      }
      state.blocks = buildBlocks()
      state.flag = false
      props.detcReady && props.detcReady(detectorThis.detector)
      props.autoStart && exec()
    }).catch(e=>{
      state.error = true;
      _this.$Message.error(e?.message)
    });
    //取对应环境中配置项
    let evnConfig=await _this.$envConfig; 
    enableShowAllItems.value=evnConfig.enableShowAllItems;
    }
)

onBeforeUnmount(
  () => {
    clearTimeout(detectorThis.timer)
  }
)

const renderItemStatusIcon = (item) => {
  if (item.status === 'forbid' && detectorThis.errInfo.indexOf(item.itemCode) === -1) {
    detectorThis.errItem.push(item)
    detectorThis.errInfo.push(item.itemCode)
  }
  // 客户校验判断谨慎类还是禁止类
  const ready = null
  const running = <div style={{display:'flex',alignItems:'center'}}><img src={Loading} style={{ fontSize: '20px' }} class="anticon-spin anticon-loading" /><span>探测中...</span></div>
  const success = <div style={{display:'flex',alignItems:'center'}}><img src={Pass} style={{ fontSize: '20px' }}/><span>通过</span></div>
  const warning = <div style={{display:'flex',alignItems:'center'}}><img src={Warn} style={{ fontSize: '20px' }}/><span>提示</span></div>
  const forbid = <div style={{display:'flex',alignItems:'center'}}><img src={UnPass} style={{ fontSize: '20px' }}/><span>未通过</span></div>

  const statusOptions = {
    ready,
    running,
    success,
    warning, // 禁止优先级 大于 谨慎
    forbid
  }

  if (statusOptions[item.status]) {
    return statusOptions[item.status]
  }
}

const renderItemResult = (item) => {
  // const resultOptions = {
  //     "ready": <span>......</span>,
  //     "running": <span>......</span>,
  //     "success": <span>通过</span>,
  //     "warning": <span>警告</span>,
  //     "forbid": <span>不通过</span>
  // }
  if (item.itemName === '保证金金额校验' && typeof item.messageResults[0] === 'string') {
    const [depositNames, mes] = item.messageResults[0].split(']')
    const [a, ...b] = depositNames.split(', ')
    const res = [a.split('[')[1], ...b]
    item.messageResults[0] = res.map(v => `[${v}]${mes}\n`)
  }
  const resultOptions = {
    ready: <span>{item?.messageResults[0]}</span>,
    running: <span>{item?.messageResults[0]}</span>,
    success: <span>{item?.messageResults[0]}</span>,
    warning: <span>{item?.messageResults[0]}</span>,
    forbid: <span>{item?.messageResults[0]}</span>
  }
  if (resultOptions[item.status]) {
    return resultOptions[item.status]
  }
}

const exec =async (acquireData) => {
  const reqQueue = detectorThis.items.map(item => () => {
    return get(`/base/detector/exec/${item.detectorCode}/${item.itemCode}`, props.param,{},state.belongServer)
  })
  await getBreakLimitList();
  const asyncRunEvents =  () => {
    for (let i = 0; i < reqQueue.length; i++) {
      // 排序运行每个单项
      detectorThis.items[i].status = 'running'
      updateItem(detectorThis.items[i])
       reqQueue[i]().then((ret) => {
        const custType = ret.message[1]
        const item = detectorThis.items[i]
        item.done = true
        item.licit = ret.pass || (item.failureProcessMode === 'WARNING')
        if (item.itemCode === 'LimitStatusExecutor') {
          item.licit = ret.pass
        }
        item.messageResults = ret.message
        if (ret.message && ret.message.length === 0) {
          item.messageResults = [(item.licit) ? getComponentLangData().throughInter : getComponentLangData().unthrough]
        }

        if( state.breakLimitList &&  state.breakLimitList.length>0)  {
          state.breakLimitList.forEach(bItem=>{
            if(bItem.itemCode==item.itemCode){
              let msg=['<已申请突破限制>'];
              if(item.messageResults && item.messageResults.length>0){
                msg= item.messageResults.concat(msg);
              }
              item.licit=true;
              item.messageResults=msg;
              ret.pass=true;
              item.status=true;
            }
          })
        }

        // 更新状态
        if (ret.pass) {
          if (custType === 'Cautious') {
            item.status = 'warning'
          } else if (custType === 'Prohibited') {
            item.status = 'forbid'
          } else {
            item.status = 'success'
          }
        } else if (!ret.pass && item.failureProcessMode === 'WARNING') {
          item.status = 'warning'
        } else {
          item.status = 'forbid'
        }
        // if(i === 2){
        //     item.licit = ret.pass;
        //     item.status = ret.pass ? 'success' : 'forbid'
        // }

        detectorThis.timer = updateItem(item, acquireData)
      })
    }
  }
  return asyncRunEvents()
}

/**
     * getComponentLangData().monitoringAndProcessCondition
     */
const watchStatus = (acquireData) => {
  const blocks = state.blocks
  let fullDone = true
  let fullLicit = true
  let fullBreakLimit = 'N'
  // console.log(blocks)
  blocks.forEach((block) => {
    let done = true
    let licit = true
    let breakLimit = 'N'
    block.items.forEach((item) => {
      done = done && item.done
      licit = licit && item.licit
      if (item.breakLimit === 'Y'&&!item.licit) {
        breakLimit = item.breakLimit
      }
    })
    block.done = done
    block.licit = licit
    fullDone = fullDone && done
    fullLicit = fullLicit && licit
    breakLimit === 'Y' ? fullBreakLimit =  breakLimit : null
    if (done) {
      block.message = licit ? getComponentLangData().throughInter : getComponentLangData().unthrough
      if (!licit) {
        block.messageColor = 'red'
      }
    }
  })

  if (acquireData) {
    acquireData([...blocks])
  } else {
    state.blocks = [...blocks]
    state.done = fullDone
    state.result = fullLicit
  }

  
  if (fullDone) {
    props.callback && props.callback(fullLicit,state.blocks,props.param, fullBreakLimit)
  }
}
const sortBlock = (blockItem, prefix) => {
  const block = {}
  block.items = [...blockItem.items.filter(item => item.status === 'forbid'), ...blockItem.items.filter(item => item.status === 'warning'), ...blockItem.items.filter(item => item.status === 'success')]
  let prompt = false
  if (block.items.every(item => item.status === 'success' || item.status === 'warning')) {
    prompt = true
  }
  return block.items.map((item, itemIndex) => {
    return (
                <div key={item.itemCode}
                    class={`${prefix}-detector-container-table-box-bodyItem`}>
                    <span class='item' style={{width: prompt? '380px':'200px'}}>{item.itemName}</span>
                    <span class="status">
                        {renderItemStatusIcon(item)}
                    </span>
                    <span class="result">
                        {renderItemResult(item)}
                    </span>
                </div>
    )
  })
}
const updateItem = (item, acquireData) => {
  const blockIndex = item.blockIndex
  const inBlockIndex = item.inBlockIndex

  const blocks = state.blocks
  blocks[blockIndex].items[inBlockIndex] ={...item}

  // this.setState({blocks:[...blocks]});
  watchStatus(acquireData)
}
/**
     * getComponentLangData().accordingToDetailItem，构建分组信息
     * @returns {Array}
     */
const buildBlocks = () => {
  const items = detectorThis.items

  const blocks = []

  // 把所有的分组先计算出来
  const blockCodes = {}
  for (let i = 0; i < items.length; i++) {
    const item = items[i]
    if (!item.groupCode) {
      item.groupCode = 'NULL:'
    }
    item.status = 'ready'
    item.done = false
    item.licit = false
    item.messageResults = []

    let cnt = blockCodes[item.groupCode] || 0
    blockCodes[item.groupCode] = ++cnt
  }
  for (const k in blockCodes) {
    const codes = k.split(':')
    let code, name
    if (codes.length >= 2) {
      code = codes[0]
      name = codes[1]
    } else {
      code = k
      name = k
    }
    blocks.push({
      code,
      header: name || '',
      count: blockCodes[k],
      groupCode: k,
      status: '',
      message: '',
      messageColor: '',
      items: []
    })
  }

  // 把每个项放到相应的分组中去
  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i]
    for (let j = 0; j < items.length; j++) {
      const item = items[j]
      if (item.groupCode === block.groupCode) {
        item.blockIndex = i // 当前项所在块的序号
        item.inBlockIndex = block.items.length // 当前项在块中的序号
        block.items.push(item)
      }
    }
  }

  return blocks
}
const _requireData = (acquireData) => {
  if (!param) {
    console.error(getComponentLangData().callParam)
    return
  }
  if (!code) {
    console.error(getComponentLangData().callCode)
    return
  }
  get(`/base/detector/${code}`, param,{},'config').then((res) => {
    console.log(res.items)
    detectorThis.items = res.items
    state.belongServer = res.belongServer
    buildBlocks()
    exec((data) => {
      acquireData && acquireData(data)
    })

  })
  // console.log(this._detcStart())
}
const _detcStart = () => {
  exec()
  return detectorThis.de
}
const _detcReset = () => {
  state.blocks = buildBlocks()
}
const _getResult = () => {
  return state.result
}

const _isDone = () => {
  return state.done
}

const _errArr = () => {
  return detectorThis.errInfo
}

// _errCode = () => {
//     return this.errInfo
// }

const _errItem = () => {
  return detectorThis.errItem
}

const _forbidItem = () => {
  const temp = []
  state.blocks.forEach(block => {
    block.items.forEach(item => {
      if (item.licit === false) {
        temp.push(item)
      }
    })
  })
  return temp
}
const getUnPass = () => {
  const temp = []
  state.blocks.forEach(block => {
    block.items.forEach(item => {
      if (item.status !== "success") {
        temp.push(item)
      }
    })
  })
  return temp
}

const close = (m) => {
  props.onClick()
}
let blockTable = (block)=>{  
  if (enableShowAllItems.value || props.param.isPrecheck) {
      block=block.items;//配置文件中开启展示所有检测项 或者 是预检，则展示所有。
  }else{ //非预检场景，展示未通过的探测项
      block=block.items.filter(i=>i.status!=='success'&&i.status!=='running')
  }
  return(
  <Table
  columns={columns}
  dataSource={block}
  pagination={false}
  bordered
  />
  )

}

const _renderDetector = () => {

  let blocks=props.param.isPrecheck ? state.blocks : state.blocks.filter(i=>i.done&&i.message!=='通过'||i.items.some(item=>item.status==='warning'));

  if(state.done&&getUnPass().length==0&&!props.param.isPrecheck){
    return  <div class='m'>
                    <div class={`${_prefix}-detector`} style={{display:'flex',alignItems:'center',justifyContent:'center'}}><img src={AllPass} style={{width:'300px',margin:'50px 0px'}}/></div></div>
  }
  if(state.error){
    return <div></div>
  }
  return (
            <div class='m'>
                    <div class={`${_prefix}-detector`}>
                      {!state.done&&<div class={`${_prefix}-detector-loading`}><img class={`${_prefix}-detector-loading-gif`} src={Loading2}/><span class={`${_prefix}-detector-loading-message`}>风险探测中...</span></div>}
                        {blocks.map((block, index) => {
                          return (
                                <div key={index} class={`${_prefix}-detector-container`} >
                                    <div class={`${_prefix}-detector-container-title`} style={{ borderBottom: block.header && block.header.length > 0 ? '#e6e6e6 solid 1px' : 'none' }}>
                                        <span class={`${_prefix}-detector-container-title-hLine`} />
                                        <span style={{ display: block.header && block.header.length > 0 ? 'block' : 'none' }}
                                            class={`${_prefix}-detector-container-title-text`}>{block.header}</span>
                                            <div style={{marginLeft:'10px'}}>{block.done?props.customEvent&&props.customEvent.length>0&&props.customEvent.find(custom=>custom.code===block.code)&&block.licit===false?<div>{props.customEvent.find(custom=>custom.code===block.code)['element']}</div>:undefined:undefined}</div>       
                                    </div>
                                    <div class={`${_prefix}-detector-container-table`}>
                                      {blockTable(block)}
                                    </div>
                                </div>
                          )
                        })}
                    </div>
            </div>
  )
}
defineExpose({
getResult:_getResult,
getUnPass:getUnPass,
getBlocks:()=>state.blocks,
})
</script>
<style lang="less">
   @import url('./style/index.less');
</style>
